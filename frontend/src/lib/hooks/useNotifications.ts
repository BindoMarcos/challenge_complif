'use client';
import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { useToast } from '@/components/ui/use-toast';

const socket = io(process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001', {
    autoConnect: false,
});

export function useNotifications() {
    const { toast } = useToast();

    useEffect(() => {
        socket.connect();

        socket.on('business:statusChange', ({ businessName, fromStatus, toStatus }) => {
            toast({
                title: '📋 Estado actualizado',
                description: `${businessName}: ${fromStatus} → ${toStatus}`,
                duration: 5000,
            });
        });

        return () => {
            socket.disconnect();
        };
    }, [toast]);
}