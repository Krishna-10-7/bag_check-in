import { prisma } from '@/app/lib/prisma';
import { NextResponse } from 'next/server';

// POST: Checkout by QR code
export async function POST(request) {
    try {
        const body = await request.json();
        const { qrCode } = body;

        if (!qrCode) {
            return NextResponse.json(
                { error: 'QR code is required' },
                { status: 400 }
            );
        }

        // Find user by QR code
        const user = await prisma.user.findUnique({
            where: { qrCode },
            include: {
                bags: {
                    where: { status: 'CHECKED_IN' },
                    include: { seat: true }
                }
            }
        });

        if (!user) {
            return NextResponse.json(
                { error: 'User not found' },
                { status: 404 }
            );
        }

        if (user.bags.length === 0) {
            return NextResponse.json(
                { error: 'No checked-in bags found for this user', user },
                { status: 404 }
            );
        }

        const bag = user.bags[0];

        // Checkout the bag
        const [updatedBag, seat] = await prisma.$transaction([
            prisma.bag.update({
                where: { id: bag.id },
                data: {
                    status: 'CHECKED_OUT',
                    outTime: new Date()
                },
                include: { seat: true, user: true }
            }),
            prisma.seat.update({
                where: { id: bag.seatId },
                data: { status: 'AVAILABLE' }
            })
        ]);

        return NextResponse.json({
            success: true,
            message: 'Bag checked out successfully',
            user,
            bag: updatedBag,
            seatLabel: bag.seat.label
        });

    } catch (error) {
        console.error('Checkout error:', error);
        return NextResponse.json(
            { error: 'Failed to checkout bag' },
            { status: 500 }
        );
    }
}
