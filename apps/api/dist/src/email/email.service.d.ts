import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export declare class EmailService implements OnModuleInit {
    private readonly config;
    private readonly logger;
    private transporter;
    constructor(config: ConfigService);
    onModuleInit(): Promise<void>;
    send(to: string, subject: string, html: string): Promise<{
        success: boolean;
        error?: undefined;
        dev?: undefined;
    } | {
        success: boolean;
        error: string;
        dev?: undefined;
    } | {
        success: boolean;
        dev: boolean;
        error?: undefined;
    }>;
    sendWelcome(to: string, firstName: string): Promise<{
        success: boolean;
        error?: undefined;
        dev?: undefined;
    } | {
        success: boolean;
        error: string;
        dev?: undefined;
    } | {
        success: boolean;
        dev: boolean;
        error?: undefined;
    }>;
    sendOrderConfirmation(to: string, order: {
        orderNumber: string;
        eventTitle: string;
        items: Array<{
            ticketType: string;
            quantity: number;
            unitPrice: number;
        }>;
        totalAmount: number;
    }): Promise<{
        success: boolean;
        error?: undefined;
        dev?: undefined;
    } | {
        success: boolean;
        error: string;
        dev?: undefined;
    } | {
        success: boolean;
        dev: boolean;
        error?: undefined;
    }>;
    sendPasswordReset(to: string, firstName: string, resetToken: string): Promise<{
        success: boolean;
        error?: undefined;
        dev?: undefined;
    } | {
        success: boolean;
        error: string;
        dev?: undefined;
    } | {
        success: boolean;
        dev: boolean;
        error?: undefined;
    }>;
    sendEmailVerification(to: string, firstName: string, verifyToken: string): Promise<{
        success: boolean;
        error?: undefined;
        dev?: undefined;
    } | {
        success: boolean;
        error: string;
        dev?: undefined;
    } | {
        success: boolean;
        dev: boolean;
        error?: undefined;
    }>;
    sendEventUpdate(to: string, firstName: string, eventTitle: string, updateMessage: string): Promise<{
        success: boolean;
        error?: undefined;
        dev?: undefined;
    } | {
        success: boolean;
        error: string;
        dev?: undefined;
    } | {
        success: boolean;
        dev: boolean;
        error?: undefined;
    }>;
}
