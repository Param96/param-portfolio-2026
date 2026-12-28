"use client";

import { Share2, Bookmark, Check } from "lucide-react";
import posthog from "@/lib/track";
import { useState, useEffect } from "react";

interface BlogArticleActionsProps {
  articleId: string;
  articleTitle: string;
}

export default function BlogArticleActions({ articleId, articleTitle }: BlogArticleActionsProps) {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("bookmarked_articles");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.includes(articleId)) {
        setIsBookmarked(true);
      }
    }
  }, [articleId]);

  const handleShare = async () => {
    posthog.capture("article_shared", {
      article_id: articleId,
      article_title: articleTitle,
    });
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: articleTitle,
          url: window.location.href,
        });
      } catch (err) {
        // Closing the share sheet without choosing anything is not a fault.
        if ((err as Error).name !== "AbortError") console.error("Error sharing", err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(window.location.href);
      } catch {
        return;
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleBookmark = () => {
    posthog.capture("article_bookmarked", {
      article_id: articleId,
      article_title: articleTitle,
    });
    
    const saved = localStorage.getItem("bookmarked_articles");
    let parsed: string[] = saved ? JSON.parse(saved) : [];
    
    if (isBookmarked) {
      parsed = parsed.filter(id => id !== articleId);
      setIsBookmarked(false);
    } else {
      parsed.push(articleId);
      setIsBookmarked(true);
    }
    
    localStorage.setItem("bookmarked_articles", JSON.stringify(parsed));
  };

  return (
    <div className="h-acts">
      <button type="button" onClick={handleShare}>
        {copied ? <Check aria-hidden="true" /> : <Share2 aria-hidden="true" />}
        <span role="status">{copied ? "Link copied" : "Share"}</span>
      </button>
      <button type="button" onClick={handleBookmark} aria-pressed={isBookmarked}>
        <Bookmark aria-hidden="true" fill={isBookmarked ? "currentColor" : "none"} />
        {isBookmarked ? "Saved" : "Save for later"}
      </button>
    </div>
  );
}
