import React, { useState } from 'react';
import {
  Globe,
  CreditCard,
  Ship,
  Plane,
  Factory,
  Wrench,
  Check,
  ArrowRight,
  Download,
  User,
  Building2,
  FileText,
  PhoneCall,
  MapPin,
  Target,
  Eye,
  HeartHandshake,
  ChevronDown,
} from 'lucide-react';
import { downloadChecklistPdf } from '../lib/checklistPdf';

interface AboutViewProps {
  onOpenRfq: () => void;
  onOpenLogistics: () => void;
  onBackToCatalog: () => void;
}

const SERVICES = [
  {
    title: 'Importação África do Sul → MZ',
    icon: <Globe className="w-5 h-5 text-white" />,
    image: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=800&q=80',
    bullets: [
      'Compra de produtos na África do Sul',
      'Importação África do Sul → Moçambique',
      'Gestão completa do processo',
      'Você não precisa saber nada sobre importação',
    ],
    action: 'rfq',
  },
  {
    title: 'Pagamento a Fornecedores',
    icon: <CreditCard className="w-5 h-5 text-white" />,
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80',
    bullets: [
      'Pagamos os seus fornecedores na África do Sul (ZAR)',
      'Eliminamos bloqueios bancários',
      'Câmbio transparente em MZN/ZAR',
      'Sem burocracia',
    ],
    action: 'rfq',
  },
  {
    title: 'Logística Marítima',
    icon: <Ship className="w-5 h-5 text-white" />,
    image: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=800&q=80',
    bullets: [
      'Frete marítimo 30–60 dias',
      'Ideal para grandes volumes',
      'Documentação alfandegária',
      'Desembaraço incluído',
    ],
    action: 'logistics',
  },
  {
    title: 'Logística Aérea',
    icon: <Plane className="w-5 h-5 text-white" />,
    image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=800&q=80',
    bullets: [
      'Entrega expressa 3–15 dias',
      'Para encomendas urgentes',
      'Rastreio em tempo real',
      'Seguro de mercadoria',
    ],
    action: 'logistics',
  },
  {
    title: 'Equipamentos Industriais',
    icon: <Factory className="w-5 h-5 text-white" />,
    image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
    bullets: [
      'Máquinas e equipamentos industriais',
      'Importação sob encomenda',
      'Instalação no local incluída',
      'Soluções chave-na-mão',
    ],
    action: 'rfq',
  },
  {
    title: 'Manutenção e Suporte',
    icon: <Wrench className="w-5 h-5 text-white" />,
    image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=800&q=80',
    bullets: [
      'Diagnóstico técnico',
      'Manutenção preventiva e corretiva',
      'Suporte pós-venda',
      'Peças de reposição',
    ],
    action: 'rfq',
  },
];

const FAQS = [
  {
    q: 'Qual o prazo de entrega das importações?',
    a: 'Envios rodoviários expressos da África do Sul: 2 a 7 dias úteis. Frete aéreo e marítimo variam conforme o volume e a cidade de destino.',
  },
  {
    q: 'Quanto custa importar?',
    a: 'Depende do produto, peso, volume e modal. Enviamos cotação detalhada e sem compromisso em 24h.',
  },
  {
    q: 'Como funciona o pagamento aos fornecedores na África do Sul?',
    a: 'Pagamos diretamente em Rands (ZAR) ou USD. Você paga em meticais com câmbio transparente e comprovativo.',
  },
  {
    q: 'Que documentos preciso fornecer?',
    a: 'Particulares: BI/passaporte e NUIT. Empresas: NUIT, alvará e fatura proforma. Tratamos da documentação alfandegária.',
  },
  {
    q: 'É seguro? Tenho garantia?',
    a: 'Sim — inspeção pré-embarque, seguro opcional e acompanhamento ponto-a-ponto até a sua porta.',
  },
  {
    q: 'Importam qualquer produto?',
    a: 'Sim, exceto produtos proibidos pela legislação moçambicana.',
  },
  {
    q: 'Quais cidades de Moçambique atendem?',
    a: 'Entregamos em todo o país: Maputo, Matola, Beira, Nampula, Pemba e demais províncias.',
  },
  {
    q: 'Qual o pedido mínimo?',
    a: 'Não temos pedido mínimo. Atendemos desde encomendas pessoais até importações industriais.',
  },
  {
    q: 'Posso acompanhar o meu pedido?',
    a: 'Sim. Enviamos atualizações regulares por WhatsApp e código de rastreio quando aplicável.',
  },
  {
    q: 'Como começo?',
    a: 'Mande uma mensagem para +258 84 612 7536 ou preencha o formulário de orçamento. Respondemos em até 1h útil.',
  },
];

export const AboutView: React.FC<AboutViewProps> = ({
  onOpenRfq,
  onOpenLogistics,
  onBackToCatalog,
}) => {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  return (
    <section className="max-w-[1440px] mx-auto px-4 lg:px-6 py-8 space-y-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#059669] rounded-3xl p-8 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-lg">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
            Sobre Nós · LFM Solutions
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold mt-1.5 leading-tight">
            Conectamos Moçambique aos melhores fornecedores da África do Sul
          </h1>
          <p className="text-sm text-emerald-100 mt-3 leading-relaxed">
            Cuidamos de todo o processo de importação: compra junto a fornecedores verificados na África do Sul, pagamento em Rands (ZAR) sem burocracia, transporte consolidado e desembaraço aduaneiro até à entrega em Moçambique.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            onClick={downloadChecklistPdf}
            className="px-5 py-3 rounded-full bg-white text-[#059669] font-bold text-xs sm:text-sm flex items-center gap-2 hover:bg-emerald-50 transition shadow cursor-pointer"
          >
            <Download className="w-4 h-4" /> Baixar checklist em PDF
          </button>
          <button
            onClick={onBackToCatalog}
            className="px-5 py-3 rounded-full border border-white/30 hover:bg-white/10 text-white font-semibold text-xs sm:text-sm transition cursor-pointer"
          >
            Ver Catálogo
          </button>
        </div>
      </div>

      {/* Quem somos */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-[#059669]">
          Quem somos
        </span>
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          LFM Solutions
        </h2>
        <div className="space-y-3 text-sm text-slate-600 leading-relaxed max-w-4xl">
          <p>
            A <strong>LFM Solutions</strong> nasceu para resolver um problema real em Moçambique: a dificuldade de importar produtos da África do Sul, pagar fornecedores em Rands (ZAR) e gerir toda a logística e alfândega envolvida.
          </p>
          <p>
            Hoje, oferecemos um serviço <em>end-to-end</em>: compramos junto aos melhores fornecedores na África do Sul, tratamos do pagamento, consolidamos a carga, gerimos o transporte e o desembaraço aduaneiro e entregamos na sua porta.
          </p>
          <p className="font-semibold text-slate-800">
            Sediados em Maputo, atendemos empresas e particulares em todo o país.
          </p>
        </div>
      </div>

      {/* Os nossos princípios: Missão, Visão, Valores */}
      <div>
        <div className="mb-5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#059669]">
            Os nossos princípios
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
            Missão, Visão e Valores
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#059669] flex items-center justify-center">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-lg text-slate-900">Missão</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Resolver toda a cadeia de importação internacional para empresas e particulares em Moçambique, com simplicidade e segurança.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#059669] flex items-center justify-center">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-lg text-slate-900">Visão</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Ser a referência de confiança em importação e logística completa em Moçambique.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#059669] flex items-center justify-center">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-lg text-slate-900">Valores</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Transparência, rapidez, atendimento personalizado e compromisso com cada cliente.
            </p>
          </div>
        </div>
      </div>

      {/* 6 Principais Serviços */}
      <div>
        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-[#059669]">
            Nossos Serviços
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
            Soluções Completas de Importação e Logística
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SERVICES.map((svc) => (
            <div
              key={svc.title}
              className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-lg transition flex flex-col"
            >
              <div className="relative h-52 bg-slate-100 overflow-hidden">
                <img
                  src={svc.image}
                  alt={svc.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 w-10 h-10 rounded-xl bg-[#10b981] flex items-center justify-center shadow-md">
                  {svc.icon}
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900 mb-3">
                    {svc.title}
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-600">
                    {svc.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-[#10b981] shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={svc.action === 'logistics' ? onOpenLogistics : onOpenRfq}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#10b981] hover:text-[#059669] cursor-pointer w-fit"
                >
                  Ver detalhes <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Checklist de Importação */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 space-y-8 shadow-xs">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Checklist de Importação
          </h2>
          <p className="text-sm text-slate-600">
            Use este checklist para preparar a sua importação. A nossa equipa orienta-o em cada passo — basta enviar uma mensagem no WhatsApp{' '}
            <a
              href="https://wa.me/258846127536"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#059669] font-bold hover:underline"
            >
              +258 84 612 7536
            </a>.
          </p>
          <div className="pt-2">
            <button
              onClick={downloadChecklistPdf}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#10b981] hover:bg-[#10b981] text-white font-bold text-sm shadow-md transition cursor-pointer"
            >
              <Download className="w-4 h-4" /> Baixar checklist em PDF
            </button>
          </div>
        </div>

        {/* Particulares vs Empresas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#10b981] flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-slate-900">Particulares</h3>
                <p className="text-xs text-slate-500">Para importações pessoais</p>
              </div>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {[
                'BI ou Passaporte válido',
                'NUIT (Número Único de Identificação Tributária)',
                'Comprovativo de morada',
                'Fatura proforma do fornecedor',
                'Descrição detalhada da mercadoria',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#10b981] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#10b981] flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-slate-900">Empresas</h3>
                <p className="text-xs text-slate-500">Importação corporativa e revenda</p>
              </div>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {[
                'Alvará de comerciante / certidão comercial',
                'NUIT da empresa',
                'BI do representante legal',
                'Fatura proforma assinada pelo fornecedor',
                'Packing list e Bill of Lading (B/L) ou AWB',
                'Licença de importação (quando aplicável)',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#10b981] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Informação que precisamos de si */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6">
          <h3 className="font-extrabold text-base text-slate-900 mb-3">
            Informação que precisamos de si
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm text-slate-700">
            {[
              'Tipo de produto e quantidade',
              'Origem (África do Sul — Joanesburgo, Durban, Pretória, etc.)',
              'Modal preferido (rodoviário expresso / aéreo / marítimo)',
              'Cidade de entrega em Moçambique',
              'Prazo desejado',
            ].map((info) => (
              <div key={info} className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#10b981] shrink-0" />
                <span>{info}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Nota de Apoio */}
        <div className="rounded-2xl bg-emerald-50/70 border border-emerald-100 p-4 flex items-center gap-3 text-xs sm:text-sm text-slate-700">
          <FileText className="w-5 h-5 text-[#10b981] shrink-0" />
          <span>
            <strong>Não tem todos os documentos?</strong> Sem problema — a nossa equipa orienta-o passo a passo no processo, incluindo NUIT e licenças quando necessário.
          </span>
        </div>

        {/* Contactos */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://wa.me/258846127536"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 font-bold text-[#059669] hover:underline"
            >
              <PhoneCall className="w-4 h-4" /> WhatsApp +258 84 612 7536
            </a>
            <a href="tel:+258846127536" className="flex items-center gap-1.5 font-semibold hover:text-[#059669]">
              <PhoneCall className="w-4 h-4" /> Tel +258 84 612 7536
            </a>
            <a
              href="mailto:contato@lfmsolutions.co.mz"
              className="font-bold text-[#059669] hover:underline"
            >
              contato@lfmsolutions.co.mz
            </a>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#059669]" />
            <span>Maputo, Moçambique</span>
          </div>
        </div>
      </div>

      {/* Perguntas Frequentes (FAQ) */}
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="text-center mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-[#059669]">
            Dúvidas Frequentes
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            Perguntas Frequentes
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={item.q}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
              >
                <button
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/70 transition"
                >
                  <span className="font-bold text-sm sm:text-base text-slate-900">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#059669] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-4 pt-1 text-sm text-slate-600 border-t border-slate-100 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
