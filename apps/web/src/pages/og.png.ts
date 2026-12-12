import type { APIRoute } from "astro";
import { socialImage } from "../lib/socialImage";

export const GET: APIRoute = () => socialImage();
