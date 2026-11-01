// src/components/Toast.tsx
import { useEffect } from 'react';

export interface ToastMessage {
    id: string;
    tipo: 'sucesso' | 'erro' | 'info' | 'alerta';
    mensagem: string;
}

interface ToastProps {
    toasts: ToastMessage[];
    onRemove: (id: string) => void;
}

export default function Toast({ toasts, onRemove }: ToastProps) {
    return (
        <div
            style={{
                position: 'fixed',
                top: '20px',
                right: '20px',
                zIndex: 9999,
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                pointerEvents: 'none',
            }}
        >
            {toasts.map((toast) => (
                <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
            ))}
        </div>
    );
}

function ToastItem({ toast, onRemove }: { toast: ToastMessage; onRemove: (id: string) => void }) {
    useEffect(() => {
        const timer = setTimeout(() => {
            onRemove(toast.id);
        }, 4000); // Some automaticamente após 4 segundos

        return () => clearTimeout(timer);
    }, [toast.id, onRemove]);

    // Estilos temáticos medievais baseados no tipo de aviso
    const CORES = {
        sucesso: { borda: '#58d888', fundo: 'rgba(20, 50, 30, 0.95)', icone: '🛡️' },
        erro: { borda: '#e53e3e', fundo: 'rgba(60, 15, 15, 0.95)', icone: '💀' },
        alerta: { borda: '#e6951b', fundo: 'rgba(50, 35, 15, 0.95)', icone: '⚠️' },
        info: { borda: '#3182ce', fundo: 'rgba(15, 35, 60, 0.95)', icone: '📜' },
    };

    const estilo = CORES[toast.tipo] || CORES.info;

    return (
        <div
            style={{
                pointerEvents: 'auto',
                minWidth: '260px',
                maxWidth: '340px',
                padding: '12px 16px',
                backgroundColor: estilo.fundo,
                border: `2px solid ${estilo.borda}`,
                borderRadius: '6px',
                color: '#e6dfd5',
                fontFamily: '"Courier New", Courier, monospace',
                fontSize: '13px',
                fontWeight: 'bold',
                boxShadow: '0 8px 20px rgba(0,0,0,0.8), inset 0 0 10px rgba(0,0,0,0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                animation: 'slideIn 0.3s ease-out forwards',
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '18px' }}>{estilo.icone}</span>
                <span>{toast.mensagem}</span>
            </div>
            <button
                onClick={() => onRemove(toast.id)}
                style={{
                    background: 'none',
                    border: 'none',
                    color: '#aaa',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    padding: '0 4px',
                }}
            >
                ✕
            </button>
        </div>
    );
}