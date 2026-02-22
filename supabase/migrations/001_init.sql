-- 1. Create Tables

-- Profiles table (extends auth.users)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    avatar_url TEXT,
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Posts table
CREATE TABLE public.posts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    author_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    body TEXT,
    image_url TEXT,
    post_type TEXT CHECK (post_type IN ('discussion', 'news', 'meme')) NOT NULL DEFAULT 'discussion',
    upvotes INTEGER DEFAULT 0 NOT NULL,
    comment_count INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Comments table
CREATE TABLE public.comments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE NOT NULL,
    author_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    parent_id UUID REFERENCES public.comments(id) ON DELETE CASCADE, -- For nested comments
    body TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Votes table to prevent double voting
CREATE TABLE public.votes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE NOT NULL,
    vote_type INTEGER CHECK (vote_type IN (1, -1)) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    UNIQUE(user_id, post_id) -- One vote per user per post
);


-- 2. Setup Row Level Security (RLS)

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Public profiles are viewable by everyone." 
ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile." 
ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile." 
ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Posts Policies
CREATE POLICY "Posts are viewable by everyone." 
ON public.posts FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert posts." 
ON public.posts FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update own posts." 
ON public.posts FOR UPDATE USING (auth.uid() = author_id);

CREATE POLICY "Users can delete own posts." 
ON public.posts FOR DELETE USING (auth.uid() = author_id);

-- Comments Policies
CREATE POLICY "Comments are viewable by everyone." 
ON public.comments FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert comments." 
ON public.comments FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update own comments." 
ON public.comments FOR UPDATE USING (auth.uid() = author_id);

CREATE POLICY "Users can delete own comments." 
ON public.comments FOR DELETE USING (auth.uid() = author_id);

-- Votes Policies
CREATE POLICY "Votes are viewable by everyone." 
ON public.votes FOR SELECT USING (true);

CREATE POLICY "Authenticated users can vote." 
ON public.votes FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unvote/change vote." 
ON public.votes FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can remove their vote." 
ON public.votes FOR DELETE USING (auth.uid() = user_id);


-- 3. Triggers for comment count and new user profile

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'user_' || substr(NEW.id::text, 1, 6)),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Function to update post comment count
CREATE OR REPLACE FUNCTION public.update_comment_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.posts SET comment_count = comment_count + 1 WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.posts SET comment_count = comment_count - 1 WHERE id = OLD.post_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_comment_added_or_removed
  AFTER INSERT OR DELETE ON public.comments
  FOR EACH ROW EXECUTE PROCEDURE public.update_comment_count();


-- 4. Setup Storage Bucket for Memes

-- This requires the storage schema, we assume it's available in Supabase
INSERT INTO storage.buckets (id, name, public) 
VALUES ('memes', 'memes', true)
ON CONFLICT (id) DO NOTHING;

-- Storage Policies
CREATE POLICY "Meme images are publicly accessible." 
ON storage.objects FOR SELECT USING (bucket_id = 'memes');

CREATE POLICY "Authenticated users can upload memes." 
ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'memes' AND auth.role() = 'authenticated'
);
