# Inspire: what to make with it

After a shared purchase, an offcut may still be useful. [Open Inspire](https://nestramarket.vercel.app/?lang=en#/inspire) to see what fits the material you already have. Start with the desk organizer in the example, then choose **View cutting plan** to check the dimensions.

The example uses **48% of the eucalyptus, 57% of the acrylic, and 9% of the leather**. Each percentage compares the area of the required parts with its own starting piece and rounds to a whole percent. The spaces between cuts and around the edges are excluded. These are layout estimates. The shape of the remaining material determines what you can make next.

The built-in catalog works without an AI key. When available, the AI can suggest additional ideas for the first selected material. Editing dimensions and opening the cutting plan do not place an order.

The table opens with three materials as an example: eucalyptus, acrylic and leather. You can change their sizes, leave out the ones you do not have and add any of our 18, grouped in seven families that go from wood and boards to fabric and leather. A piece posted in the market arrives with its own size.

**Several materials at once.** Ideas that combine them come first, such as a desk organizer with an eucalyptus base, acrylic dividers and a leather pad. One of these is offered only if each of its parts fits in its piece and the thickness is right.

Each idea has up to four views:

- **Material:** what it is made of.
- **Pieces:** the cutting plan on each of your pieces.
- **Result:** the finished object, how long it takes and how hard it is. The time is our own estimate.
- **Exploded view:** the parts taken apart, drawn with their real sizes. Only two of the ideas that combine materials have it, because we know exactly how they go together.

**Care** tells you about each material:

- What it is like and what it is good for.
- How to work with it safely. Who cuts it, the dust, the eyes, the gloves and what never goes under a laser.
- How not to waste it. How to plan the cuts, how to store it and what still comes out of a small leftover.
- What to do with what is left. The button takes you to the **Material library** (*Materialoteca* in Spanish), where you post it and somebody else picks it up. That person contributes 2.00 USDC. All of it goes to NESTRA for connecting you two and arranging the handover. If you want to be paid you can sell the piece instead.

Tap what it is for or ask in your own words, and it remembers what you asked about each piece. You can also set the time you have, your level and your tools. Saving an idea puts it in My Projects, only in this browser, and it opens again on the same table. If you ask how to cut, glue or paint the material, it tells you the tools. It only suggests ideas whose parts really fit. If the material is not right for that, it says so and explains why.

**The tools and the steps change with the material.**

- The workshop cuts aluminum unit with a guillotine, and you file the sharp edges with gloves on.
- Foamed PVC board is cut with a craft knife and a metal ruler.
- Acrylic is scored 10 to 15 times and snapped over the edge of a table. A workshop makes the small holes because it cracks near an edge.
- The glass shop cuts glass and polishes its edges.
- The workshop cuts stone, tile and fiber cement because their dust is harmful.
- Denim, faux leather and vinyl tarpaulin are cut with scissors, and leather with a craft knife and a metal ruler. Then they are sewn or joined with rivets, snaps or contact adhesive.

**Inspire says no when it is not safe.**

- It refuses to cut PVC, faux leather, vinyl tarpaulin or leather with a laser, because they can give off toxic gases. An idea of the AI that names a laser for one of them is left out.
- It refuses to heat PVC, faux leather or tarpaulin for the same reason.
- It refuses anything that touches food, is for a baby, goes next to a flame or has to hold weight, such as a chair or a shelf.
- For a hot mug on a glass coaster it warns that ordinary glass can crack.

The published site uses the 42 ideas we wrote for one material, four that combine several and an AI. There are at least six for every material, and each piece in the market has a button that says how many fit in it. The AI adds its own ideas and the same code checks that they fit. It works with one piece at a time, so with several materials it gets the first one and the page says so. Without an API key in the server only the written ideas appear.

![Inspire with three materials on the table, a desk organizer made of them and more ideas below](../images/inspire.webp)

Inspire needs no key for the written ideas. For ideas made by AI set `GEMINI_API_KEY` or `GROQ_API_KEY` in the environment or in `web/.env.local`, which git ignores. [Publishing](../publishing.md) has the other settings. Each server asks the AI at most 40 new questions an hour. Past that, or if the provider has no room, the page shows the ideas we wrote.

The pictures of the finished objects are examples we prepared, not photos of something somebody made with your piece. The tests of Inspire's AI use made-up answers. On December 26, 2026 we also asked the published site for a pencil box and a door sign in MDF and it answered with ideas of the AI. The written ideas match your question by keywords. If it has no idea to suggest, it says so.

The safety and storage tips come from safety agencies, makers and trade guides. Their links are next to each tip in [`web/src/data/care.ts`](../../web/src/data/care.ts), and [`web/src/data/care.test.ts`](../../web/src/data/care.test.ts) checks that no material is left without them.

Proof that an idea with several materials is offered only when all of its parts fit: [`web/src/data/mixes.test.ts`](../../web/src/data/mixes.test.ts). Proof that every written idea fits its material: [`web/src/data/ideas.test.ts`](https://github.com/jfacundoayala/nestra/blob/2ee64066d3eed6ad43cc60bc37c0d8807ae2093b/web/src/data/ideas.test.ts) and [`web/server/inspire.test.ts`](https://github.com/jfacundoayala/nestra/blob/2ee64066d3eed6ad43cc60bc37c0d8807ae2093b/web/server/inspire.test.ts). Proof that Inspire says no when the material cannot do the job: [`web/src/data/wish.test.ts`](https://github.com/jfacundoayala/nestra/blob/2ee64066d3eed6ad43cc60bc37c0d8807ae2093b/web/src/data/wish.test.ts) and test `A20` in [`web/e2e/emily.spec.ts`](https://github.com/jfacundoayala/nestra/blob/2ee64066d3eed6ad43cc60bc37c0d8807ae2093b/web/e2e/emily.spec.ts#L216).

See also [the judge's guide](../test-guide.md#5-get-ideas) and [the technical overview](../technical-overview.md).
