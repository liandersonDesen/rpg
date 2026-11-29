// src/components/AndroidDownload.tsx
import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';

// 🔗 Cole aqui o seu link do GitHub Releases
export const LINK_DOWNLOAD_APK = 'https://github.com/liandersonDesen/rpg-mobile/releases/download/v1.0.0/Cinzas-de-eldrhaven-v1.0.0.apk';

export function TelaMobileDownload({ isAndroid }: { isAndroid: boolean }) {
  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: '#0c0a09',
      backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0.92)), url("/background/fundo_cinzas.jpg")',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      color: '#e6dfd5',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      fontFamily: '"Courier New", Courier, monospace',
      padding: '20px',
      textAlign: 'center',
      zIndex: 9999
    }}>
      <div style={{
        backgroundColor: 'rgba(28, 24, 20, 0.95)',
        border: '4px solid #783804',
        borderRadius: '6px',
        padding: '28px 24px',
        maxWidth: '420px',
        width: '100%',
        boxShadow: '0 12px 36px rgba(0,0,0,0.9)'
      }}>
        <h2 style={{ color: '#f8b259', fontSize: '20px', marginBottom: '12px', letterSpacing: '2px', textShadow: '2px 2px #000' }}>
          ⚔️ CINZAS DE ELDRHAVEN
        </h2>

        {isAndroid ? (
          <>
            <p style={{ fontSize: '13px', color: '#e6dfd5', lineHeight: '1.6', marginBottom: '22px' }}>
              As terras de Eldrhaven também aguardam nos dispositivos móveis! Baixe a versão oficial para Android e continue sua jornada.
            </p>

            <a
              href={LINK_DOWNLOAD_APK}
              download="CinzasDeEldrhaven.apk"
              style={{
                display: 'inline-block',
                padding: '14px 24px',
                backgroundColor: '#e6951b',
                color: '#fff',
                border: '2px solid #f8d838',
                borderRadius: '4px',
                fontWeight: 'bold',
                fontSize: '14px',
                textDecoration: 'none',
                letterSpacing: '1px',
                boxShadow: '0 4px 0 #783804',
                marginBottom: '20px'
              }}
            >
              📥 BAIXAR APK (ANDROID)
            </a>

            <p style={{ fontSize: '11px', color: '#a89f91', lineHeight: '1.5', borderTop: '1px solid #3a2e26', paddingTop: '14px' }}>
              <strong>OBS:</strong> Como o jogo é baixado fora da Play Store, seu Android exibirá um aviso de segurança. Basta tocar em <em>"Fazer o download mesmo assim"</em> e permitir a instalação.
            </p>
          </>
        ) : (
          <p style={{ fontSize: '13px', color: '#e6dfd5', lineHeight: '1.6' }}>
            No momento, o aplicativo mobile está disponível apenas para <strong>Android (.apk)</strong>. Acesse pelo seu <strong>computador</strong> para jogar diretamente pelo navegador!
          </p>
        )}
      </div>
    </div>
  );
}

export function BotaoFlutuanteAndroid() {
  const [aberto, setAberto] = useState(false);

  const urlCompleta = LINK_DOWNLOAD_APK.startsWith('http')
    ? LINK_DOWNLOAD_APK
    : window.location.origin + LINK_DOWNLOAD_APK;

  return (
    <>
      <button
        onClick={() => setAberto(true)}
        title="Jogar no Android"
        style={{
          position: 'fixed',
          bottom: '16px',
          right: '16px',
          zIndex: 9998,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '10px 14px',
          backgroundColor: 'rgba(28, 24, 20, 0.92)',
          color: '#f8b259',
          border: '2px solid #783804',
          borderRadius: '6px',
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '12px',
          fontWeight: 'bold',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.8)',
        }}
      >
        <span>📱</span>
        <span>JOGAR NO ANDROID</span>
      </button>

      {aberto && (
        <div
          onClick={() => setAberto(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 10000,
            padding: '20px',
            fontFamily: '"Courier New", Courier, monospace',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#1c1814',
              border: '4px solid #783804',
              borderRadius: '6px',
              padding: '24px',
              maxWidth: '360px',
              width: '100%',
              textAlign: 'center',
              color: '#e6dfd5',
              boxShadow: '0 12px 36px rgba(0, 0, 0, 0.95)',
              position: 'relative',
            }}
          >
            <button
              onClick={() => setAberto(false)}
              aria-label="Fechar"
              style={{
                position: 'absolute',
                top: '10px',
                right: '12px',
                background: 'none',
                border: 'none',
                color: '#a89f91',
                fontSize: '18px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              ✕
            </button>

            <h3 style={{ color: '#f8b259', fontSize: '16px', marginBottom: '10px', letterSpacing: '1px' }}>
              ⚔️ VERSÃO ANDROID
            </h3>

            <p style={{ fontSize: '12px', color: '#ccc', marginBottom: '16px', lineHeight: '1.5' }}>
              Aponte a câmera do seu celular para baixar direto no aparelho:
            </p>

            {/* QR Code gerado localmente em SVG */}
            <div style={{
              backgroundColor: '#fff',
              padding: '12px',
              borderRadius: '6px',
              display: 'inline-block',
              border: '3px solid #e6951b',
              marginBottom: '16px',
            }}>
              <QRCodeSVG
                value={urlCompleta}
                size={170}
                bgColor="#ffffff"
                fgColor="#000000"
                level="M"
              />
            </div>

            <div style={{ fontSize: '11px', color: '#a89f91', marginBottom: '14px' }}>
              — OU BAIXE PELO COMPUTADOR —
            </div>

            <a
              href={LINK_DOWNLOAD_APK}
              download="CinzasDeEldrhaven.apk"
              style={{
                display: 'block',
                padding: '12px 16px',
                backgroundColor: '#e6951b',
                color: '#fff',
                border: '2px solid #f8d838',
                borderRadius: '4px',
                fontWeight: 'bold',
                fontSize: '13px',
                textDecoration: 'none',
                letterSpacing: '1px',
                boxShadow: '0 4px 0 #783804',
              }}
            >
              📥 BAIXAR .APK DIRETO
            </a>
          </div>
        </div>
      )}
    </>
  );
}
