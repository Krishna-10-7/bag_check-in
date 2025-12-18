import { prisma } from '@/app/lib/prisma';
import { NextResponse } from 'next/server';

// GET: Get seat grid status
export async function GET() {
    try {
        const seats = await prisma.seat.findMany({
            orderBy: [{ row: 'asc' }, { column: 'asc' }],
            include: {
                bags: {
                    where: { status: 'CHECKED_IN' },
                    include: { user: true }
                }
            }
        });

        // Get grid dimensions from config
        const rowsConfig = await prisma.config.findUnique({ where: { key: 'grid_rows' } });
        const colsConfig = await prisma.config.findUnique({ where: { key: 'grid_columns' } });

        const gridConfig = {
            rows: rowsConfig ? parseInt(rowsConfig.value) : 5,
            columns: colsConfig ? parseInt(colsConfig.value) : 10
        };

        const stats = {
            total: seats.length,
            available: seats.filter(s => s.status === 'AVAILABLE').length,
            occupied: seats.filter(s => s.status === 'OCCUPIED').length
        };

        return NextResponse.json({ seats, gridConfig, stats });
    } catch (error) {
        console.error('Seats fetch error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch seats' },
            { status: 500 }
        );
    }
}

// POST: Initialize or update seat grid
export async function POST(request) {
    try {
        const body = await request.json();
        const { rows, columns } = body;

        if (!rows || !columns || rows < 1 || columns < 1) {
            return NextResponse.json(
                { error: 'Valid rows and columns are required' },
                { status: 400 }
            );
        }

        // Check if any bags are currently checked in
        const checkedInBags = await prisma.bag.count({
            where: { status: 'CHECKED_IN' }
        });

        if (checkedInBags > 0) {
            return NextResponse.json(
                { error: 'Cannot resize grid while bags are checked in' },
                { status: 400 }
            );
        }

        // Delete existing seats and recreate
        await prisma.seat.deleteMany();

        // Create new seats
        const seats = [];
        for (let row = 1; row <= rows; row++) {
            for (let col = 1; col <= columns; col++) {
                seats.push({
                    row,
                    column: col,
                    label: `R${row}C${col}`,
                    status: 'AVAILABLE'
                });
            }
        }

        await prisma.seat.createMany({ data: seats });

        // Save grid config
        await prisma.config.upsert({
            where: { key: 'grid_rows' },
            update: { value: String(rows) },
            create: { key: 'grid_rows', value: String(rows) }
        });

        await prisma.config.upsert({
            where: { key: 'grid_columns' },
            update: { value: String(columns) },
            create: { key: 'grid_columns', value: String(columns) }
        });

        const createdSeats = await prisma.seat.findMany({
            orderBy: [{ row: 'asc' }, { column: 'asc' }]
        });

        return NextResponse.json({
            success: true,
            message: `Created ${rows}x${columns} grid (${rows * columns} seats)`,
            seats: createdSeats,
            gridConfig: { rows, columns }
        });

    } catch (error) {
        console.error('Seats create error:', error);
        return NextResponse.json(
            { error: 'Failed to create seats' },
            { status: 500 }
        );
    }
}
