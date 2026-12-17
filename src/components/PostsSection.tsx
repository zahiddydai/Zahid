import { ArrowRight } from 'lucide-react';
import type { PostItem } from '../types/cms';

interface PostsSectionProps {
  kicker: string;
  heading: string;
  posts: PostItem[];
  onSelectPost: (post: PostItem) => void;
}

export function PostsSection({
  kicker,
  heading,
  posts,
  onSelectPost,
}: PostsSectionProps) {
  const publishedPosts = posts.filter((p) => p.published);

  if (publishedPosts.length === 0) {
    return null;
  }

  return (
    <section id="posts" className="border-b border-white/6 bg-[#0B0D12] py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-widest text-amber-400 uppercase">
              {kicker}
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {heading}
            </h2>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {publishedPosts.map((post) => (
            <article
              key={post.id}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/8 bg-[#131720] p-6 transition-colors duration-200 hover:border-amber-500/35"
            >
              <div>
                {post.coverImageUrl && (
                  <div className="mb-4 aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/8">
                    <img
                      src={post.coverImageUrl}
                      alt={post.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                {/* Clean unboxed inline metadata */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="font-medium text-amber-400">{post.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.publishedAt}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.readTime}</span>
                </div>

                <h3 className="font-display mt-3 text-lg font-semibold leading-snug text-white">
                  <button
                    type="button"
                    onClick={() => onSelectPost(post)}
                    className="text-left transition-colors hover:text-amber-400 focus-visible:outline-none focus-visible:underline"
                  >
                    {post.title}
                  </button>
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  {post.excerpt}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-white/6">
                <button
                  type="button"
                  onClick={() => onSelectPost(post)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-amber-400 transition-colors hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-sm"
                >
                  <span>Read Article</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
