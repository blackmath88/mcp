# What is behind the list?

When an AI app connects to an MCP server, the first thing it receives is a list of tool names, descriptions and schemas. The model never sees more than that. In my work in change management, the recurring figure is the person who knows what a name really reaches and so becomes the integration layer. Here that name is a page, a file, a database or another program. I wanted a newcomer to see what they were being handed without having to ask such a person.

## From a conversation to a lab

The first commit after the initial one, on 18 November 2026, records an opening conversation about MCP and some proposed exhibits. By 21 November there was a [concept](CONCEPT.md), a [conversation synthesis](docs/concept/CONVERSATION-SYNTHESIS.md) and a first working slice. The central question was written down on that day:

> When an AI gains access to a capability, what has it actually gained access to?

The seed was an inventory metaphor, like entering a game world and being handed a shovel. The decisive extension was an item that is itself a program or a map. A tool is not only a command. It can be a workshop.

The first answer was too much. The [earlier workbench](lab/README.md) was an IDE-style layout with a twelve-specimen route, a tool belt, a capability atlas and a "Lens" for classifying tool listings. A supporting tooling layer, the [Lab Factory](tooling/README.md), ran research and review workers. Much of it is still here as reference, and I did not rewrite it to look tidier.

## The turning point

Around 22 November the work narrowed. [D20 and D21](docs/DECISIONS.md) made one picture the centre: every server drawn as the same workshop building, with the `tools/list` board at the front desk, nine places a tool can sit and the world outside the walls. Pixel art was [replaced by line icons](docs/DECISIONS.md) the same day, and returned as critters on 25 and 26 November, when the library of real servers needed some play. On 25 November the lab went public on Cloudflare Workers static assets (D23). The stack came from a Foldkit, Effect and Alchemy template, but Alchemy only stayed a gated declaration. The site is deployed with wrangler, and the [handoff](docs/HANDOFF.md) says so.

The lab also kept a rule about itself: say where the picture simplifies, label what is simulated, and never present browser-side execution as MCP traffic. The data is invented. The client and server are real, inside the tab.

## Where it leads

This repository is a sibling and predecessor of my private Alchemy learning lab. That lab's explainer grew out of this one, and it keeps the habit of separating a simulated change from a real operation. FIREBRINGER, a private study of coding missions, also uses MCP, though I have not built it on this lab. Closer to home, the [README](README.md) holds a 2 December research note from a podcast lead about an MCP gateway. I could not retrieve the discussion, so it stays a lead and not a source.

The question I do not think a drawing can settle: when a tool list is honest about what is behind it, who still has to read it, and who decides what the AI may do with it?

---

*Last revised 2026-12-15. History gives context; it does not approve plans or authorise actions. Links point only to sources this repository's audience can open.*
