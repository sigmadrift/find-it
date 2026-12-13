import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';

const PEOPLE = [
  { name: 'Seonyoung Kang', href: 'https://github.com/ksyee', handle: 'github.com/ksyee' },
  { name: 'Jongdeok Kim', href: 'https://github.com/bellori729', handle: 'github.com/bellori729' },
  { name: 'Yunjoo Cho', href: 'https://github.com/zooyaam', handle: 'github.com/zooyaam' },
  {
    name: 'Hyunju Jung',
    href: 'https://www.instagram.com/jujung.hyn/',
    handle: 'instagram.com/jujung.hyn'
  }
];

const Credit = () => {
  useHeaderConfig(
    () => ({
      isShowPrev: true,
      children: '만든 사람들',
      empty: true
    }),
    []
  );

  return (
    <div className="min-h-nav-safe">
      <div className="mx-auto w-full max-w-[1120px] px-4 pt-5 pb-16 md:px-6 md:pt-10">
        <h1 className="text-title text-ink md:text-display hidden font-bold md:block">
          만든 사람들
        </h1>
        <ul className="rounded-surface border-line bg-paper divide-line max-w-[640px] divide-y overflow-hidden border md:mt-6">
          {PEOPLE.map((person) => (
            <li
              key={person.href}
              className="hover:bg-ground has-[a:focus-visible]:outline-signal relative px-4 py-3 transition-colors has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2"
            >
              <a
                href={person.href}
                className="text-lead text-ink block font-semibold outline-none after:absolute after:inset-0 after:content-['']"
              >
                {person.name}
              </a>
              <p className="text-body text-slate">{person.handle}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Credit;
