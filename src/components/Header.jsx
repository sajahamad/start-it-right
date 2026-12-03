import { Menu, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.webp';
import majors from '../data/majors.json';
import { formatArabicCount } from '../utils/format.js';
import { filterMajors } from '../utils/majors.js';
import { matchesQuery } from '../utils/normalizeArabic.js';
import { getUniversities } from '../utils/universities.js';

const links = [
  { to: '/', label: 'الرئيسية' },
  { to: '/majors', label: 'التخصصات' },
  { to: '/universities', label: 'الجامعات' },
  { to: '/compare', label: 'قارن بين تخصصات' },
  { to: '/guide', label: 'دليل أول سنة' },
  { to: '/resources', label: 'مصادر مجانية' },
];

const SEARCH_DEBOUNCE_MS = 180;
const MAX_RESULTS = 5;
const LISTBOX_ID = 'header-search-listbox';
const MOBILE_NAV_ID = 'mobile-nav';
const universities = getUniversities(majors);

function NavLinks({ onLinkClick }) {
  return links.map((link) => (
    <NavLink
      key={link.to}
      to={link.to}
      end={link.to === '/'}
      onClick={onLinkClick}
      className={({ isActive }) =>
        `border-b-2 pb-1 text-[15px] font-medium transition-colors ${
          isActive ? 'border-primary font-bold text-ink' : 'border-transparent text-muted hover:text-ink'
        }`
      }
    >
      {link.label}
    </NavLink>
  ));
}

function SearchOption({ option, isActive, onSelect, onHover }) {
  return (
    <li
      id={option.id}
      role="option"
      aria-selected={isActive}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => onSelect(option)}
      onMouseEnter={onHover}
      className={`cursor-pointer rounded-lg px-3 py-2 ${isActive ? 'bg-surface' : 'hover:bg-surface'}`}
    >
      <span className="block text-sm font-bold text-ink">{option.title}</span>
      <span className="block text-xs text-muted">{option.subtitle}</span>
    </li>
  );
}

function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false); // حقل البحث بعرض كامل على الجوال
  const [isListOpen, setIsListOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef(null);
  const searchAreaRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 10);
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  // أي تنقّل لصفحة تانية بيسكّر الاقتراحات والقائمة وبيمسح الحقل
  const locationKey = `${location.pathname}${location.search}`;
  const [prevLocationKey, setPrevLocationKey] = useState(locationKey);
  if (locationKey !== prevLocationKey) {
    setPrevLocationKey(locationKey);
    setQuery('');
    setDebouncedQuery('');
    setIsListOpen(false);
    setIsSearchOpen(false);
    setIsMenuOpen(false);
  }

  useEffect(() => {
    if (isSearchOpen) inputRef.current?.focus();
  }, [isSearchOpen]);

  // إغلاق الاقتراحات عند الضغط برا منطقة البحث
  useEffect(() => {
    function handlePointerDown(event) {
      if (searchAreaRef.current && !searchAreaRef.current.contains(event.target)) {
        setIsListOpen(false);
      }
    }
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  const trimmedQuery = debouncedQuery.trim();

  const majorOptions = useMemo(
    () =>
      trimmedQuery
        ? filterMajors(majors, { search: trimmedQuery })
            .slice(0, MAX_RESULTS)
            .map((major) => ({
              id: `search-major-${major.id}`,
              to: `/majors/${major.id}`,
              title: major.name,
              subtitle: major.faculty,
            }))
        : [],
    [trimmedQuery],
  );

  const universityOptions = useMemo(
    () =>
      trimmedQuery
        ? universities
            .filter((university) => matchesQuery(trimmedQuery, university.name))
            .slice(0, MAX_RESULTS)
            .map((university) => ({
              id: `search-university-${university.id}`,
              to: `/universities/${university.id}`,
              title: university.name,
              subtitle: formatArabicCount(university.majorsCount, 'تخصص'),
            }))
        : [],
    [trimmedQuery],
  );

  const options = useMemo(() => [...majorOptions, ...universityOptions], [majorOptions, universityOptions]);

  const [prevTrimmedQuery, setPrevTrimmedQuery] = useState(trimmedQuery);
  if (trimmedQuery !== prevTrimmedQuery) {
    setPrevTrimmedQuery(trimmedQuery);
    setActiveIndex(-1);
  }

  const showPopup = isListOpen && trimmedQuery !== '';
  const showListbox = showPopup && options.length > 0;

  function goTo(path) {
    setIsListOpen(false);
    inputRef.current?.blur();
    navigate(path);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const value = query.trim();
    if (!value) {
      setIsSearchOpen(true);
      inputRef.current?.focus();
      return;
    }
    goTo(`/majors?q=${encodeURIComponent(value)}`);
  }

  function closeSearch() {
    setQuery('');
    setIsListOpen(false);
    setIsSearchOpen(false);
  }

  function handleKeyDown(event) {
    switch (event.key) {
      case 'ArrowDown':
        if (options.length === 0) return;
        event.preventDefault();
        setIsListOpen(true);
        setActiveIndex((index) => (index + 1) % options.length);
        break;
      case 'ArrowUp':
        if (options.length === 0) return;
        event.preventDefault();
        setIsListOpen(true);
        setActiveIndex((index) => (index <= 0 ? options.length - 1 : index - 1));
        break;
      case 'Enter':
        if (showListbox && activeIndex >= 0) {
          event.preventDefault();
          goTo(options[activeIndex].to);
        }
        break;
      case 'Escape':
        event.preventDefault();
        if (showPopup) {
          setIsListOpen(false);
          setActiveIndex(-1);
        } else {
          closeSearch();
          event.currentTarget.blur();
        }
        break;
      default:
        break;
    }
  }

  function renderGroup(label, groupOptions, offset) {
    if (groupOptions.length === 0) return null;
    const labelId = `${LISTBOX_ID}-${offset === 0 ? 'majors' : 'universities'}`;
    return (
      <li role="presentation" className="mb-3 last:mb-0">
        <p id={labelId} className="mb-1.5 px-1 text-xs font-bold text-muted">
          {label}
        </p>
        <ul role="group" aria-labelledby={labelId} className="flex flex-col gap-1">
          {groupOptions.map((option, index) => (
            <SearchOption
              key={option.id}
              option={option}
              isActive={activeIndex === offset + index}
              onSelect={(selected) => goTo(selected.to)}
              onHover={() => setActiveIndex(offset + index)}
            />
          ))}
        </ul>
      </li>
    );
  }

  return (
    <header
      className={`sticky top-0 z-20 border-b border-border bg-white transition-shadow print:hidden ${
        isScrolled ? 'shadow-sm' : ''
      }`}
    >
      <div className="relative mx-auto flex w-full max-w-6xl items-center gap-2 px-4 py-3 sm:gap-4 sm:px-6">
        <NavLink to="/" className="shrink-0">
          <img src={logo} alt="ابدأها صح" width="143" height="32" className="h-7 w-auto object-contain sm:h-8" />
        </NavLink>

        <div ref={searchAreaRef} className="contents">
          <form
            role="search"
            onSubmit={handleSubmit}
            className={`flex items-center gap-1.5 sm:gap-2 ${
              isSearchOpen
                ? 'absolute inset-0 z-30 bg-white px-4 sm:relative sm:inset-auto sm:z-auto sm:shrink-0 sm:bg-transparent sm:px-0'
                : 'relative shrink-0'
            }`}
          >
            <button
              type="submit"
              aria-label={query.trim() ? 'ابحث' : 'فتح البحث'}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border text-muted transition hover:border-primary hover:text-primary sm:h-9 sm:w-9"
            >
              <Search className="h-4 w-4 sm:h-4.5 sm:w-4.5" strokeWidth={2} aria-hidden="true" />
            </button>

            <input
              ref={inputRef}
              type="search"
              role="combobox"
              aria-label="ابحث عن تخصص أو جامعة"
              aria-expanded={showListbox}
              aria-controls={LISTBOX_ID}
              aria-autocomplete="list"
              aria-activedescendant={showListbox && activeIndex >= 0 ? options[activeIndex]?.id : undefined}
              autoComplete="off"
              enterKeyHint="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setIsListOpen(true);
              }}
              onFocus={() => setIsListOpen(true)}
              onKeyDown={handleKeyDown}
              placeholder="دور عن تخصص أو جامعة..."
              className={`rounded-lg border border-border px-3 py-2 text-sm text-ink outline-none transition-colors hover:border-primary focus:border-primary sm:block sm:w-36 sm:flex-none md:w-56 ${
                isSearchOpen ? 'min-w-0 flex-1' : 'hidden'
              }`}
            />

            {isSearchOpen && (
              <button
                type="button"
                onClick={closeSearch}
                aria-label="إغلاق البحث"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border text-muted sm:hidden"
              >
                <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            )}
          </form>

          {showPopup && (
            <div className="absolute inset-x-4 top-full z-30 mt-2 rounded-2xl border border-border bg-white p-4 shadow-lg sm:inset-x-auto sm:right-6 sm:w-80 md:w-96">
              {options.length === 0 ? (
                <div className="py-6 text-center" role="status">
                  <p className="text-sm text-ink">لا توجد نتائج مطابقة لـ '{trimmedQuery}'</p>
                  <p className="mt-1 text-xs text-muted">جرّب كلمة أخرى مثل: طب، هندسة، جامعة...</p>
                </div>
              ) : (
                <>
                  <ul id={LISTBOX_ID} role="listbox" aria-label="نتائج البحث" className="max-h-80 overflow-y-auto">
                    {renderGroup('التخصصات', majorOptions, 0)}
                    {renderGroup('الجامعات', universityOptions, majorOptions.length)}
                  </ul>
                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => goTo(`/majors?q=${encodeURIComponent(trimmedQuery)}`)}
                    className="mt-3 w-full rounded-lg border-t border-border pt-3 text-sm font-bold text-primary hover:underline"
                  >
                    عرض كل النتائج لـ '{trimmedQuery}' ←
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-1 items-center justify-end gap-4">
          <nav className="mt-1 hidden items-center gap-5 lg:flex" aria-label="القائمة الرئيسية">
            <NavLinks />
          </nav>

          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-label={isMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={isMenuOpen}
            aria-controls={MOBILE_NAV_ID}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-white sm:h-9 sm:w-9 lg:hidden"
          >
            {isMenuOpen ? (
              <X className="h-4 w-4 sm:h-4.5 sm:w-4.5" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4 sm:h-4.5 sm:w-4.5" strokeWidth={2} aria-hidden="true" />
            )}
          </button>
        </div>

        <nav
          id={MOBILE_NAV_ID}
          aria-label="القائمة الرئيسية"
          hidden={!isMenuOpen}
          className="absolute inset-x-0 top-full z-20 flex flex-col items-center gap-4 border-b border-border bg-white px-4 py-5 shadow-md lg:hidden"
        >
          <NavLinks onLinkClick={() => setIsMenuOpen(false)} />
        </nav>
      </div>
    </header>
  );
}

export default Header;
