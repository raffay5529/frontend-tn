import { Suspense } from "react";
import Blog from "@/views/public/Blog";
import BlogPageSkeleton from "@/components/skeletons/public/BlogPageSkeleton";
import api from "@/services/api";

export const dynamic = "force-dynamic";

const BLOG_HERO_IMAGE =
  "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1800&q=85";

export default function BlogPage() {
  return (
    <Suspense fallback={<BlogPageSkeleton />}>
      <BlogData />
    </Suspense>
  );
}

async function BlogData() {
  let articles = [];
  let error = "";

  try {
    const response = await api.get("/content/blogs");
    if (!response?.success || !Array.isArray(response.blogs)) {
      throw new Error(response?.message || "Unable to load journal articles.");
    }
    articles = response.blogs.map((blog) => ({
      ...blog,
      id: blog._id || blog.slug,
      image: blog.coverImage || BLOG_HERO_IMAGE,
      excerpt: blog.description,
      body: blog.content,
      date: blog.publishedAt
        ? new Date(blog.publishedAt).toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })
        : "",
      takeaways: Array.isArray(blog.takeaways) ? blog.takeaways : [],
    }));
  } catch (loadError) {
    error =
      loadError?.data?.message ||
      loadError?.message ||
      "Unable to load journal articles.";
  }

  return <Blog articles={articles} error={error} />;
}
