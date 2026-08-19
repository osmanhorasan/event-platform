import { PrismaService } from '../prisma/prisma.service';
import { CreateVenueDto } from './dto/create-venue.dto';
import { UpdateVenueDto } from './dto/update-venue.dto';
import { Prisma } from '@prisma/client';
export declare class VenuesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(city?: string): Promise<({
        _count: {
            events: number;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        address: string | null;
        city: string | null;
        country: string | null;
        capacity: number | null;
        mapConfig: Prisma.JsonValue | null;
    })[]>;
    findOne(id: string): Promise<{
        _count: {
            events: number;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        address: string | null;
        city: string | null;
        country: string | null;
        capacity: number | null;
        mapConfig: Prisma.JsonValue | null;
    }>;
    create(dto: CreateVenueDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        address: string | null;
        city: string | null;
        country: string | null;
        capacity: number | null;
        mapConfig: Prisma.JsonValue | null;
    }>;
    update(id: string, dto: UpdateVenueDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        address: string | null;
        city: string | null;
        country: string | null;
        capacity: number | null;
        mapConfig: Prisma.JsonValue | null;
    }>;
    remove(id: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        address: string | null;
        city: string | null;
        country: string | null;
        capacity: number | null;
        mapConfig: Prisma.JsonValue | null;
    }>;
}
