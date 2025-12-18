import { prisma } from '@/app/lib/prisma';
import { NextResponse } from 'next/server';

// POST: Process QR scan - find/create user and assign bag to available seat
export async function POST(request) {
    try {
        const body = await request.json();
        const { qrCode, name, email, phone } = body;

        if (!qrCode) {
            return NextResponse.json(
                { error: 'QR code is required' },
                { status: 400 }
            );
        }

        // Find or create user
        let user = await prisma.user.findUnique({
            where: { qrCode },
            include: { bags: { include: { seat: true } } }
        });

        if (!user) {
            // Create new user if not exists
            if (!name || !email || !phone) {
                return NextResponse.json(
                    { error: 'New user requires name, email, and phone', isNewUser: true },
                    { status: 400 }
                );
            }

            user = await prisma.user.create({
                data: { qrCode, name, email, phone },
                include: { bags: { include: { seat: true } } }
            });
        }

        // Check if user already has a checked-in bag
        const existingBag = user.bags.find(bag => bag.status === 'CHECKED_IN');
        if (existingBag) {
            return NextResponse.json({
                success: true,
                message: 'User already has a checked-in bag',
                user,
                bag: existingBag,
                alreadyCheckedIn: true
            });
        }

        // Find available seat
        const availableSeat = await prisma.seat.findFirst({
            where: { status: 'AVAILABLE' },
            orderBy: [{ row: 'asc' }, { column: 'asc' }]
        });

        if (!availableSeat) {
            return NextResponse.json(
                { error: 'No available seats', user },
                { status: 400 }
            );
        }

        // Create bag and update seat status
        const [bag, seat] = await prisma.$transaction([
            prisma.bag.create({
                data: {
                    userId: user.id,
                    seatId: availableSeat.id,
                    status: 'CHECKED_IN'
                },
                include: { seat: true }
            }),
            prisma.seat.update({
                where: { id: availableSeat.id },
                data: { status: 'OCCUPIED' }
            })
        ]);

        return NextResponse.json({
            success: true,
            message: 'Bag checked in successfully',
            user,
            bag,
            seat
        });

    } catch (error) {
        console.error('Scan error:', error);
        return NextResponse.json(
            { error: 'Failed to process scan' },
            { status: 500 }
        );
    }
}
