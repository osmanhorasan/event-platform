import { VenuesService } from './venues.service';
import { CreateVenueDto } from './dto/create-venue.dto';
import { UpdateVenueDto } from './dto/update-venue.dto';
export declare class VenuesController {
    private readonly venuesService;
    constructor(venuesService: VenuesService);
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
        mapConfig: import("@prisma/client/runtime/library").JsonValue | null;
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
        mapConfig: import("@prisma/client/runtime/library").JsonValue | null;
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
        mapConfig: import("@prisma/client/runtime/library").JsonValue | null;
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
        mapConfig: import("@prisma/client/runtime/library").JsonValue | null;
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
        mapConfig: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
}
