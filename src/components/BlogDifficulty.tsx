import type { BlogDifficultyLevel } from '@/data/blogPosts/types';

const difficultyLabels: Record<BlogDifficultyLevel, string> = {
  1: 'Easy',
  2: 'Introductory',
  3: 'Intermediate',
  4: 'Advanced',
  5: 'Research-level',
};

const levelColors = ['#328475', '#548249', '#ac8025', '#bc623b', '#a54850'];

const BlogDifficulty = ({ level }: { level: BlogDifficultyLevel }) => {
  const label = difficultyLabels[level];

  return (
    <span
      role="img"
      className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-muted-foreground"
      aria-label={`Difficulty: ${label}, ${level} out of 5`}
      title={`Difficulty: ${label} (${level}/5)`}
    >
      <span className="inline-flex items-end gap-0.5" aria-hidden="true">
        {levelColors.map((color, index) => (
          <span
            key={color}
            className="w-1.5 rounded-[1px] bg-border"
            style={{ height: 6 + index * 2.5, backgroundColor: index < level ? color : undefined }}
          />
        ))}
      </span>
      <span className="difficulty-label text-foreground">{label}</span>
      <span className="tabular-nums">{level}/5</span>
    </span>
  );
};

export default BlogDifficulty;
