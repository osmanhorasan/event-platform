import { PrismaService } from '../prisma/prisma.service';
export declare class InvoiceService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    generateInvoice(orderId: string): Promise<{
        invoiceNumber: string;
        invoiceDate: string;
        dueDate: string;
        seller: {
            name: string;
            address: string;
            email: string;
        };
        buyer: {
            name: string;
            email: string;
        };
        event: {
            title: string;
            date: Date;
        };
        lines: {
            description: string;
            quantity: number;
            unitPrice: number;
            totalPrice: number;
        }[];
        subtotal: number;
        taxRate: number;
        tax: number;
        total: number;
        currency: string;
        paymentMethod: string;
        paymentDate: string | undefined;
        orderNumber: string;
    }>;
}
