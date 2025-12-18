import { prisma } from '@/app/lib/prisma';
import { NextResponse } from 'next/server';

// GET: List all bags with their status
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const search = searchParams.get('search');

        let where = {};

        if (status && status !== 'all') {
            where.status = status;
        }

        if (search) {
            where.OR = [
                { user: { name: { contains: search } } },
                { user: { qrCode: { contains: search } } },
                { seat: { label: { contains: search } } }
            ];
        }

        const bags = await prisma.bag.findMany({
            where,
            include: {
                user: true,
                seat: true
            },
            orderBy: { inTime: 'desc' }
        });

        const stats = {
            total: await prisma.bag.count(),
            checkedIn: await prisma.bag.count({ where: { status: 'CHECKED_IN' } }),
            checkedOut: await prisma.bag.count({ where: { status: 'CHECKED_OUT' } })
        };

        return NextResponse.json({ bags, stats });
    } catch (error) {
        console.error('Bags fetch error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch bags' },
            { status: 500 }
        );
    }
}

// PUT: Update bag status (checkout)
export async function PUT(request) {
    try {
        const body = await request.json();
        const { bagId, action } = body;

        if (!bagId) {
            return NextResponse.json(
                { error: 'Bag ID is required' },
                { status: 400 }
            );
        }

        const bag = await prisma.bag.findUnique({
            where: { id: bagId },
            include: { seat: true, user: true }
        });

        if (!bag) {
            return NextResponse.json(
                { error: 'Bag not found' },
                { status: 404 }
            );
        }

        if (action === 'checkout') {
            const [updatedBag, seat] = await prisma.$transaction([
                prisma.bag.update({
                    where: { id: bagId },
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
                bag: updatedBag
            });
        }

        return NextResponse.json(
            { error: 'Invalid action' },
            { status: 400 }
        );

    } catch (error) {
        console.error('Bag update error:', error);
        return NextResponse.json(
            { error: 'Failed to update bag' },
            { status: 500 }
        );
    }
}
