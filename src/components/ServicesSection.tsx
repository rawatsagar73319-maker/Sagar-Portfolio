import { FadeIn } from './FadeIn';
import { SERVICES } from '../data/portfolioData';

export function ServicesSection() {
  return (
    <div className="w-full bg-[#0B0F0C]">
      <section
        id="skills"
        className="scroll-mt-16 relative z-10 w-full bg-[#FAFBF9] text-[#1C2E1E] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-28"
      >
        <FadeIn delay={0} y={40}>
          <div className="text-center mb-14 sm:mb-20">
            <p className="text-xs uppercase tracking-widest text-[#4D6D47] mb-3">
              Capabilities · Credentials · Roadmap
            </p>
            <h2
              className="font-display moss-heading font-black uppercase leading-none tracking-tight"
              style={{ fontSize: 'clamp(3rem, 11vw, 140px)' }}
            >
              Skills &amp; Focus
            </h2>
          </div>
        </FadeIn>

        <div className="max-w-5xl mx-auto flex flex-col">
          {SERVICES.map((service, i) => (
            <FadeIn key={service.number} delay={i * 0.08} y={24}>
              <div
                className="group flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-10 md:gap-16 py-8 sm:py-10 md:py-12 px-4 -mx-4 rounded-2xl hover:bg-white transition-colors duration-200 border-[#EAECE9]"
                style={{
                  borderTop: i === 0 ? '1px solid #EAECE9' : undefined,
                  borderBottom: '1px solid #EAECE9',
                }}
              >
                <span
                  className="font-display font-black text-[#1C2E1E] group-hover:text-[#4D6D47] transition-colors duration-200 leading-none tabular-nums shrink-0"
                  style={{ fontSize: 'clamp(3rem, 9vw, 120px)' }}
                >
                  {service.number}
                </span>

                <div className="flex flex-col gap-3">
                  <h3
                    className="font-medium uppercase text-[#1C2E1E] leading-tight transition-transform duration-200 group-hover:translate-x-1"
                    style={{ fontSize: 'clamp(1.05rem, 2.2vw, 1.9rem)' }}
                  >
                    {service.name}
                  </h3>
                  <p
                    className="font-normal leading-relaxed max-w-2xl text-[#5A635A]"
                    style={{ fontSize: 'clamp(0.9rem, 1.45vw, 1.15rem)' }}
                  >
                    {service.description}
                  </p>
                  <p className="text-xs sm:text-sm font-normal text-[#738273] leading-relaxed max-w-2xl pt-1">
                    {service.highlights.map((item, idx) => (
                      <span key={item}>
                        {item}
                        {idx < service.highlights.length - 1 ? ' · ' : ''}
                      </span>
                    ))}
                  </p>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>
    </div>
  );
}
