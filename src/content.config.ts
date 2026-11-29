// Indholds-samling: guides ligger som markdown i src/content/guides/
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    // Valgfri kort udgave til søgemaskiner (under 155 tegn). Uden den bruges description.
    summary: z.string().optional(),
    // Valgfri kort titel til browserfane/Google (maks. 42 tegn). Uden den bruges title.
    seoTitle: z.string().optional(),
    // Rækkefølgen på guide-oversigten (1 = først)
    order: z.number(),
    // Sæt til dato når Jacob har godkendt teksten
    updated: z.coerce.date(),
    // Første udgivelse (29/11-2026). Styrer rækkefølge, arkiv og RSS; mangler den, bruges updated.
    published: z.coerce.date().optional(),
    // Kort billedbeskrivelse (alt-tekst) til skærmlæsere og Google
    imageAlt: z.string().optional(),
    // Svaret i 1-2 sætninger, vist øverst. Udelades, når artiklens første sætning allerede er svaret.
    shortAnswer: z.string().optional(),
    // Kort label der vises på kortet, fx "Start here"
    label: z.string().optional(),
    // Kategori i kategorilinjen (Basics, Staying safe, Everyday use, Tools, Questions)
    category: z.string().optional(),
    // Sti til illustration under public/, fx /images/articles/07-ai-scams.png
    image: z.string().optional(),
    // true = vises som stor forsidehistorie
    featured: z.boolean().optional(),
    // 'scene' = hele billedet i ramme, 'spot' = fri figur på blød klat (standard)
    figure: z.enum(['scene', 'spot']).optional(),
    // true = KLADDE: siden bygges og kan læses på sin egen adresse (til Jacobs
    // gennemlæsning), men vises ikke på forsiden, i lister, sitemap eller RSS,
    // og får noindex. Sæt til false (eller fjern) når Jacob har sagt ok.
    draft: z.boolean().optional(),
    // Det Google-søgespørgsmål artiklen er skrevet til (robotten sætter det)
    targetQuestion: z.string().optional(),
  }),
});

export const collections = { guides };
