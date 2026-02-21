import { useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SERVER_ORIGIN;

export function useExpertSocket(expertId, onSlotBooked) {
  const socketRef = useRef(null);
  const onSlotBookedRef = useRef(onSlotBooked);
  onSlotBookedRef.current = onSlotBooked;

  useEffect(() => {
    if (!expertId) return;
    const socket = io(SOCKET_URL, { path: '/socket.io', transports: ['websocket', 'polling'] });
    socketRef.current = socket;
    socket.emit('joinExpert', expertId);

    const handler = (payload) => {
      if (payload.expertId === expertId) onSlotBookedRef.current?.(payload);
    };
    socket.on('slotBooked', handler);

    return () => {
      socket.emit('leaveExpert', expertId);
      socket.off('slotBooked', handler);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [expertId]);

  return socketRef.current;
}
