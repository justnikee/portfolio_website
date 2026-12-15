import { Footer } from "@/components/landing/footer";

export default function PostsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}<Footer /></>;
}
