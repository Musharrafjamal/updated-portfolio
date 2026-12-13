import {
  Appwrite, Clerk, Cloudflare, Convex, CSS, Docker, ExpressJsDark, Figma,
  Firebase, Git, GitHubDark, HTML5, JavaScript, MongoDB, NestJS, NextJs,
  NodeJs, OpenAI, Python, React as ReactLogo, Redis, ShadcnUI, Supabase,
  TailwindCSS, TypeScript, VercelDark,
} from "developer-icons";
import {
  Braces, Database, FileSearch, Network, Server, Workflow,
} from "lucide-react";
import Image from "next/image";

function logo(name: string) {
  return <Image src={`/images/skills/${name}.svg`} width={32} height={32} alt="" />;
}

const marks = {
  TypeScript: <TypeScript />,
  JavaScript: <JavaScript />,
  Python: <Python />,
  SQL: <Database />,
  HTML: <HTML5 />,
  CSS: <CSS />,
  React: <ReactLogo />,
  "Next.js": <NextJs />,
  "React Native": <ReactLogo />,
  Expo: logo("expo"),
  Figma: <Figma />,
  "Tailwind CSS": <TailwindCSS />,
  "shadcn/ui": <ShadcnUI />,
  GSAP: logo("gsap"),
  "Node.js": <NodeJs className="tool-node" />,
  NestJS: <NestJS />,
  FastAPI: logo("fastapi"),
  Express: <ExpressJsDark />,
  "REST APIs": <Braces />,
  "Server Actions": <Server />,
  "Socket.IO": logo("socketdotio"),
  BullMQ: <Image className="tool-bull" src="/images/skills/bullmq.png" width={744} height={256} sizes="72px" alt="" />,
  "Payload CMS": logo("payload"),
  LangChain: logo("langchain"),
  LangGraph: logo("langgraph"),
  Claude: logo("claude"),
  OpenAI: <OpenAI />,
  "RAG Pipelines": <FileSearch />,
  "Agentic Systems": <Network />,
  Qdrant: logo("qdrant"),
  Neo4j: logo("neo4j"),
  PostgreSQL: logo("postgresql-elephant"),
  MongoDB: <MongoDB />,
  Redis: <Redis />,
  Convex: <Convex />,
  Firebase: <Firebase />,
  Supabase: <Supabase />,
  Appwrite: <Appwrite />,
  Docker: <Docker />,
  "Amazon S3": logo("s3"),
  "Cloudflare R2": <Cloudflare />,
  Vercel: <VercelDark />,
  Git: <Git />,
  GitHub: <GitHubDark />,
  "CI/CD": <Workflow />,
  Clerk: <Clerk />,
  Razorpay: logo("razorpay"),
  Stripe: logo("stripe"),
  Cashfree: logo("cashfree"),
};

export type Tool = keyof typeof marks;

export default function ToolMark({ name }: { name: Tool }) {
  return <span className="tool-mark" aria-hidden="true">{marks[name]}</span>;
}
