import React, { useState } from 'react';
import { ShieldCheck, Ship, PhoneCall, MapPin, X } from 'lucide-react';

interface FooterProps {
  onOpenRfq: () => void;
  onOpenLogistics: () => void;
  onOpenSell: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenRfq,
  onOpenLogistics,
  onOpenSell,
}) => {
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showAppModal, setShowAppModal] = useState<'ios' | 'android' | null>(null);

  return (
    <footer className="bg-white border-t border-slate-200 mt-12">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-10">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 text-xs text-slate-600">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <div className="text-base font-extrabold text-[#059669]">
              LFM <span className="text-[#064e3b]">Solutions</span>
            </div>
            <p className="leading-relaxed text-slate-500">
              LFM Solutions — Plataforma especializada em importação de produtos da África do Sul para Moçambique, consolidação de cargas e entregas em todo o país.
            </p>
            <div className="flex items-start gap-1.5 text-slate-700 font-semibold leading-snug">
              <MapPin className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
              <span>Maputo, Moçambique</span>
            </div>
            <div className="space-y-1">
              <a
                href="https://wa.me/258846127536"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-slate-700 hover:text-[#059669] font-semibold"
              >
                <PhoneCall className="w-4 h-4 text-[#059669]" /> +258 84 612 7536 (WhatsApp)
              </a>
              <a
                href="tel:+258846127536"
                className="flex items-center gap-1.5 text-slate-700 hover:text-[#059669] font-semibold"
              >
                <PhoneCall className="w-4 h-4 text-[#059669]" /> +258 84 612 7536
              </a>
              <a
                href="mailto:contato@lfmsolutions.co.mz"
                className="block text-[#059669] hover:underline font-semibold pt-0.5"
              >
                contato@lfmsolutions.co.mz
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 mb-3 text-sm">Obter Suporte</h4>
            <ul className="space-y-2">
              <li><button onClick={onOpenRfq} className="hover:text-[#059669] cursor-pointer">Central de Ajuda</button></li>
              <li><button onClick={onOpenRfq} className="hover:text-[#059669] cursor-pointer">Chat ao Vivo 24/7</button></li>
              <li><button onClick={onOpenLogistics} className="hover:text-[#059669] cursor-pointer">Estado do Contentor</button></li>
              <li><button onClick={onOpenRfq} className="hover:text-[#059669] cursor-pointer">Política de Reembolso</button></li>
              <li><button onClick={() => setShowPrivacy(true)} className="hover:text-[#059669] cursor-pointer">Privacidade & Termos</button></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 mb-3 text-sm">Pagamentos & Proteção</h4>
            <ul className="space-y-2">
              <li className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-[#059669]" /> Garantia Comercial</li>
              <li>M-Pesa & e-Mola Empresarial</li>
              <li>Millennium BIM / BCI / Standard Bank</li>
              <li>Inspeção de Qualidade na Origem</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 mb-3 text-sm">Logística Moçambique</h4>
            <ul className="space-y-2">
              <li><button onClick={onOpenLogistics} className="hover:text-[#059669] cursor-pointer flex items-center gap-1"><Ship className="w-3.5 h-3.5 text-[#059669]" /> Porto de Maputo</button></li>
              <li><button onClick={onOpenLogistics} className="hover:text-[#059669] cursor-pointer">Porto da Beira</button></li>
              <li><button onClick={onOpenLogistics} className="hover:text-[#059669] cursor-pointer">Porto de Nacala</button></li>
              <li><button onClick={onOpenLogistics} className="hover:text-[#059669] cursor-pointer">Frete Aéreo Express</button></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 mb-3 text-sm">Venda Connosco</h4>
            <ul className="space-y-2">
              <li><button onClick={onOpenSell} className="hover:text-[#059669] cursor-pointer">Tornar-se Fornecedor</button></li>
              <li><button onClick={onOpenRfq} className="hover:text-[#059669] cursor-pointer">Responder a RFQs</button></li>
              <li><button onClick={onOpenSell} className="hover:text-[#059669] cursor-pointer">Programa Dropshipping MZ</button></li>
            </ul>

            {/* App Store & Google Play Badges */}
            <div className="mt-5 space-y-2">
              <div className="text-[11px] font-bold text-slate-900">Baixe o nosso App</div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setShowAppModal('ios')}
                  className="bg-black hover:bg-slate-900 text-white rounded-lg px-3 py-1.5 flex items-center gap-2 border border-slate-700 transition cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current shrink-0">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.78-.96 2.84 1.04.08 2.08-.52 2.72-1.3" />
                  </svg>
                  <div className="text-left leading-none">
                    <div className="text-[8px] text-slate-300">Download on the</div>
                    <div className="text-xs font-bold">App Store</div>
                  </div>
                </button>

                <button
                  onClick={() => setShowAppModal('android')}
                  className="bg-black hover:bg-slate-900 text-white rounded-lg px-3 py-1.5 flex items-center gap-2 border border-slate-700 transition cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                    <path fill="#4285F4" d="M3.61 1.814L13.793 12 3.61 22.186a1.75 1.75 0 0 1-.41-1.13V2.944c0-.43.153-.83.41-1.13z" />
                    <path fill="#34A853" d="M17.248 8.545L13.793 12l3.455 3.455 3.902-2.218c.688-.391.688-1.083 0-1.474l-3.902-2.218z" />
                    <path fill="#FBBC05" d="M3.61 22.186L13.793 12l3.455 3.455-12.567 7.145c-.433.246-.834.162-1.071-.414z" />
                    <path fill="#EA4335" d="M17.248 8.545L4.681 1.4c-.433-.246-.834-.162-1.071.414L13.793 12l3.455-3.455z" />
                  </svg>
                  <div className="text-left leading-none">
                    <div className="text-[8px] text-slate-300 uppercase">Get it on</div>
                    <div className="text-xs font-bold">Google Play</div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <span>
              © {new Date().getFullYear()} LFM Solutions, Lda. Todos os direitos reservados.
            </span>
            <span className="hidden sm:inline text-slate-300">|</span>
            <a
              href="https://www.wehosthere.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-slate-600 hover:text-[#059669] font-semibold transition"
            >
              <span>Powered by WeHosThere</span>
              <img
                src="/wehosthere-logo.png"
                alt="WeHosThere"
                className="h-6 rounded-md bg-black px-1.5 py-0.5 object-contain"
              />
            </a>
          </div>
          <div className="flex items-center gap-3 font-semibold text-slate-600">
            <span className="px-2.5 py-1 rounded bg-slate-100">M-Pesa</span>
            <span className="px-2.5 py-1 rounded bg-slate-100">e-Mola</span>
            <span className="px-2.5 py-1 rounded bg-slate-100">Millennium BIM</span>
            <span className="px-2.5 py-1 rounded bg-emerald-50 text-[#059669]">Trade Assurance</span>
          </div>
        </div>
      </div>

      {showAppModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-xs text-slate-600">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img src="/lfm-logo.svg" alt="App LFM Solutions" className="w-9 h-9 rounded-xl object-contain" />
                <h3 className="font-extrabold text-base text-slate-900">
                  {showAppModal === 'ios' ? 'App LFM Solutions para iPhone (iOS)' : 'App LFM Solutions para Android'}
                </h3>
              </div>
              <button onClick={() => setShowAppModal(null)} className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="leading-relaxed">
              {showAppModal === 'ios'
                ? 'No Safari do seu iPhone/iPad, toque no ícone Partilhar (quadrado com seta para cima) e selecione "Adicionar à Tela de Início" para instalar a App LFM Solutions.'
                : 'No Chrome do seu telemóvel Android, toque em "Instalar" no aviso do ecrã (ou no menu ⋮ → "Instalar aplicação") para usar a App LFM Solutions diretamente.'}
            </p>
            <button
              onClick={() => setShowAppModal(null)}
              className="w-full py-2.5 rounded-full bg-[#059669] text-white font-bold text-xs cursor-pointer"
            >
              Entendi
            </button>
          </div>
        </div>
      )}

      {showPrivacy && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-3 text-xs text-slate-600">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-slate-900">
                Política de Privacidade & Termos de Uso
              </h3>
              <button onClick={() => setShowPrivacy(false)} className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p>
              A <strong>LFM Solutions, Lda.</strong> (Maputo, Moçambique) recolhe apenas os dados necessários para processar encomendas, cotações (RFQ), importação da África do Sul, desembaraço aduaneiro e entregas em Moçambique.
            </p>
            <p>
              Os seus dados nunca são vendidos a terceiros. Para remoção de conta ou suporte, contacte via WhatsApp/Tel <strong>+258 84 612 7536</strong> ou email <strong>contato@lfmsolutions.co.mz</strong>.
            </p>
          </div>
        </div>
      )}
    </footer>
  );
};
