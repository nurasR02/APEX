'use client';

import { useUser } from '@/lib/hooks/useUser';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Link from 'next/link';
import { getAllProblems } from '@/lib/problems';
import { DIFFICULTY_LABEL } from '@/lib/apex/platform';
import SignInGate from '@/components/apex/SignInGate';
import PlatformLoading from '@/components/apex/PlatformLoading';

export default function ProblemsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [tagFilter, setTagFilter] = useState<string>('all');
  const { userId, isLoaded } = useUser();

  const allProblems = getAllProblems();

  // Get all unique tags
  const allTags = Array.from(new Set(allProblems.flatMap((problem) => problem.tags))).sort();

  if (!isLoaded) return <PlatformLoading />;
  if (!userId) return <SignInGate />;

  // Filter problems based on search, difficulty, and tags
  const filteredProblems = allProblems.filter((problem) => {
    const matchesSearch =
      problem.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      problem.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDifficulty = difficultyFilter === 'all' || problem.difficulty === difficultyFilter;
    const matchesTag = tagFilter === 'all' || problem.tags.includes(tagFilter);

    return matchesSearch && matchesDifficulty && matchesTag;
  });

  const filtersOn = searchTerm !== '' || difficultyFilter !== 'all' || tagFilter !== 'all';
  const resetFilters = () => {
    setSearchTerm('');
    setDifficultyFilter('all');
    setTagFilter('all');
  };

  return (
    <div className="container-apex pb-24 pt-12 md:pt-16">
      {/* Header */}
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="label text-mist">Тренажёр задач</p>
          <h1 className="h-display mt-4 text-[40px] md:text-[64px]">
            Задачи <span className="accent-word">для разминки</span>
          </h1>
          <p className="mt-4 max-w-xl text-[17px] leading-[26px] text-mist">
            Python, JavaScript, Java и C++. Решение засчитывается, когда проходят все тесты.
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-6 lg:col-span-5">
          {[
            { n: allProblems.length, l: 'задач' },
            { n: allProblems.filter((p) => p.difficulty === 'Easy').length, l: 'лёгких' },
            { n: allTags.length, l: 'тем' },
          ].map((s) => (
            <div key={s.l}>
              <dt className="sr-only">{s.l}</dt>
              <dd>
                <span className="num block text-[44px] md:text-[56px]">{s.n}</span>
                <span className="label mt-2 block text-mist">{s.l}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Filters */}
      <div className="mt-12 grid gap-3 md:grid-cols-[1fr_200px_200px_auto]">
        <Input
          placeholder="Найти задачу"
          aria-label="Поиск по задачам"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="h-12"
        />
        <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
          <SelectTrigger className="!h-12 w-full" aria-label="Сложность">
            <SelectValue placeholder="Сложность" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Любая сложность</SelectItem>
            <SelectItem value="Easy">Лёгкая</SelectItem>
            <SelectItem value="Medium">Средняя</SelectItem>
            <SelectItem value="Hard">Сложная</SelectItem>
          </SelectContent>
        </Select>
        <Select value={tagFilter} onValueChange={setTagFilter}>
          <SelectTrigger className="!h-12 w-full" aria-label="Тема">
            <SelectValue placeholder="Тема" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Все темы</SelectItem>
            {allTags.map((tag) => (
              <SelectItem key={tag} value={tag}>
                {tag}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="ghost" onClick={resetFilters} disabled={!filtersOn}>
          Сбросить
        </Button>
      </div>

      {/* Problems list */}
      <p className="label mt-10 text-mist">
        {filteredProblems.length} из {allProblems.length}
      </p>
      <ul className="mt-4 border-t border-line">
        {filteredProblems.map((problem, i) => (
          <li key={problem.id} className="border-b border-line">
            <Link
              href={`/problem?id=${problem.id}`}
              className="group grid grid-cols-[40px_1fr_auto] items-center gap-4 py-5 transition-colors hover:bg-surface md:grid-cols-[56px_1fr_220px_120px_24px] md:gap-6 md:px-2"
            >
              <span className="label text-mist">{String(i + 1).padStart(2, '0')}</span>
              <span className="min-w-0">
                <span className="h-section block text-[20px] text-paper">{problem.name}</span>
                <span className="mt-1 block truncate text-[15px] text-mist">{problem.description}</span>
              </span>
              <span className="label hidden truncate text-mist md:block">{problem.tags.slice(0, 3).join(' · ')}</span>
              <Badge variant="secondary" className="justify-self-start">
                {DIFFICULTY_LABEL[problem.difficulty] ?? problem.difficulty}
              </Badge>
              <span aria-hidden className="label hidden text-mist transition-colors group-hover:text-paper md:block">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* No Results */}
      {filteredProblems.length === 0 && (
        <div className="py-16">
          <p className="h-section text-[24px]">Ничего не нашли</p>
          <p className="mt-2 text-mist">Уберите часть фильтров или поищите другое слово.</p>
          <Button variant="outline" className="mt-6" onClick={resetFilters}>
            Сбросить фильтры
          </Button>
        </div>
      )}
    </div>
  );
}
