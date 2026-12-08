import { MessageCircle } from 'lucide-react';
import { buildWhatsAppOrderChatUrl } from '../data/paymentConfig.js';
import { ORDER_STATUS_STEPS } from '../services/orderStore.js';
import { formatEstimatedCompletionWib } from '../utils/slaTime.js';

export default function OrderProgressStepper({ order }) {
  const activeIndex = Math.max(
    0,
    ORDER_STATUS_STEPS.findIndex((step) => step.key === order.status),
  );
  const isExpress = Boolean(order.isExpress);
  const projectedWib =
    order.status !== 'selesai'
      ? formatEstimatedCompletionWib(order.finalSlaHours, order.createdAt)
      : '';
  const waChatUrl = buildWhatsAppOrderChatUrl(order);

  const activeBadgeClass = isExpress
    ? 'bg-terracotta text-card border-terracotta'
    : 'bg-pine text-card border-pine';
  const activeTextClass = isExpress ? 'text-terracotta' : 'text-pine';
  const doneLineClass = isExpress ? 'bg-terracotta' : 'bg-pine';

  return (
    <section
      aria-label="Progres pengerjaan pesanan"
      className="no-print rounded-xl border border-hairline bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
        <div>
          <h2 className="font-display text-lg font-bold text-ink">
            Progres Pesanan
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            Tahap {activeIndex + 1} dari {ORDER_STATUS_STEPS.length}:{' '}
            <strong className={`font-semibold ${activeTextClass}`}>
              {ORDER_STATUS_STEPS[activeIndex]?.label}
            </strong>
            {projectedWib && (
              <>
                {' · '}
                <span className="font-mono text-ink">
                  Target: {projectedWib}
                </span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded border border-hairline bg-paper px-2 py-0.5 font-mono text-xs font-medium text-muted">
            {order.orderCode}
          </span>
          <span
            className={`rounded px-2 py-0.5 font-mono text-xs font-semibold ${
              isExpress
                ? 'bg-terracotta-soft text-terracotta'
                : 'border border-hairline bg-paper text-ink'
            }`}
          >
            SLA {order.finalSlaHours} JAM{isExpress ? ' · EXPRESS' : ''}
          </span>
          <a
            href={waChatUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-pine bg-paper px-2.5 py-1 text-xs font-semibold text-pine no-underline transition-colors duration-150 hover:bg-pine hover:text-card"
          >
            <MessageCircle size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>Chat Admin via WhatsApp</span>
          </a>
        </div>
      </div>

      <ol className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-5 md:gap-2">
        {ORDER_STATUS_STEPS.map((step, index) => {
          const isCompleted = index < activeIndex;
          const isCurrent = index === activeIndex;
          const isReached = index <= activeIndex;

          return (
            <li
              key={step.key}
              aria-current={isCurrent ? 'step' : undefined}
              className="relative flex items-start gap-3 md:flex-col md:items-start md:gap-2.5"
            >
              <div className="flex items-center md:w-full">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded border font-mono text-xs font-semibold transition-colors duration-150 ${
                    isCurrent || isCompleted
                      ? activeBadgeClass
                      : 'border-hairline bg-paper text-muted'
                  }`}
                >
                  {isCompleted ? (
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 7.2L5.8 10L11 4.5"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    index + 1
                  )}
                </span>

                {index < ORDER_STATUS_STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`hidden h-0.5 flex-1 md:ml-2 md:block ${
                      isCompleted ? doneLineClass : 'bg-hairline'
                    }`}
                  />
                )}
              </div>

              <div className="min-w-0 pt-0.5 md:pt-0">
                <p
                  className={`m-0 text-sm font-semibold leading-snug ${
                    isCurrent
                      ? activeTextClass
                      : isReached
                        ? 'text-ink'
                        : 'text-muted'
                  }`}
                >
                  {step.label}
                </p>
                <span className="mt-0.5 block font-mono text-xs text-muted">
                  {isCurrent
                    ? 'TAHAP AKTIF'
                    : isCompleted
                      ? 'SELESAI'
                      : 'MENUNGGU'}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
