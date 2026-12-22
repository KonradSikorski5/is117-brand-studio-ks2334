# Research — T-Shirt Store

Konrad Sikorski · IS117-005 · Sites checked Nov 3, 2026

**Idea:** One everyday white tee for students who commute to campus.

## Three sites I compared

I shopped each site the same way: US desktop, one white men's crewneck, size M, regular shipping. A few carts ended up with an L or XL, but every size costs the same. Screenshots of each product page and cart are in the `screenshots` folder of this repo.

| Site (checked Nov 3, 2026)                                              | Look                                                    | Character                                                                 | Trust and action                                                                                                                                  | What it suggests for me                                                                                                                                                   |
| ----------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Buck Mason](https://www.buckmason.com/products/white-pima-classic-tee) | Clean layout, plain labels, big product photos          | Everyperson, with some Creator because it makes shirts in its own PA mill | Authority from "Made in USA." The cart showed $48 + $8 shipping = $56 estimate before checkout.                                                   | Showing the total early felt honest. I want my cart to do the same.                                                                                                       |
| [ASKET](https://www.asket.com/en-us/mens-t-shirt-white)                 | Very minimal, lots of white space, no logo on the shirt | Sage, because it teaches you about the fabric                             | Authority from fabric facts (180gsm, made in Portugal). Social proof: 4.6/5 from 2,689 reviews. The add-to-cart panel showed $65 but no shipping. | Clear details reduce doubt. But I can only state true facts about my own shirt, not borrow ASKET's claims. Its 15 sizes and long text could also slow a quick buyer down. |
| [Uniqlo](https://www.uniqlo.com/us/en/products/E455365-000)             | Simple grid, plain product names                        | Everyperson: cheap, unisex, XXS–3XL                                       | Social proof from a "Bestseller" tag and 999+ reviews. A "Limited-Time Deals" banner, but a sale is not real scarcity. Shipping showed as TBD.    | My guess is that students want a low, clear price. A sale banner alone shouldn't be my reason to buy.                                                                     |

## Two positions

The shirt stays the same in both. Only the audience and story change.

1. **Simple everyday buy:** One white tee. Clear fit. One honest price.
2. **Blank starting point:** One plain tee as the base for your own outfits and style.

## Two persona hypotheses (not tested yet)

- **Persona A — commuting student:** Buys between class and work. Needs the size, the price, and a fast checkout. Worries about the wrong fit and surprise shipping costs.
- **Persona B — student who likes to style outfits:** Wants ideas for making a plain tee look personal. Needs outfit examples and clear product facts. Worries about looking generic.

## My choice: Persona A

For a commuting student buying one everyday tee, my store helps with picking the right size and knowing the full price before checkout. I emphasize a size guide next to the sizes and a total with shipping. I still need to check that fit and total price matter more to students than style ideas.

I picked A because the biggest problem I saw was unclear cost. ASKET's add-to-cart panel showed no shipping, and Uniqlo's cart listed it as TBD. Only Buck Mason showed an estimate early.

## Brand

- **Name:** Full Shift (from my Brand Studio work)
- **Archetype:** Everyperson
- **Voice:** plain, friendly, honest
- **Look:** Modernist-inspired. I'm using the idea of a strong grid and clear order from Josef Müller-Brockmann's _Musica Viva_ poster (1959, [V&A](https://collections.vam.ac.uk/item/O110243)), so size and price are easy to find. (Later choice: in Brand Studio I picked the bolder postmodernist yellow look; see SPEC.md.) I'll reuse my [Brand Studio](https://github.com/KonradSikorski5/is117-brand-studio-ks2334) style guide.
- **Visual alternatives:** I'll compare a modernist version (strict grid, clear order) with a postmodernist version (bolder, mixed layout) from my Brand Studio work. Same shirt, price, and headline in both.

## Honest reasons to act

| Element                                                              | Principle   | Why it could help                      | Limit                       |
| -------------------------------------------------------------------- | ----------- | -------------------------------------- | --------------------------- |
| Free size guide with real measurements before the Add to Cart button | Reciprocity | Useful help first builds trust         | It doesn't prove more sales |
| Plain, friendly student voice                                        | Liking      | Feels like it's from someone like them | I can't measure this yet    |

I won't use fake reviews, fake countdowns, fake "low stock" messages, or fabric claims I can't prove.

## Testable promise

- **User story:** As a commuting student unsure about fit, I want measurements next to the sizes so I can pick the right size.
- **Feature:** Size guide beside the size buttons, plus a total with shipping before checkout.
- **Check:** A classmate finds the size guide and the total without help.

## Assumptions

- Personas A and B are guesses based on three websites, not real customers.
- Three sites and one classmate don't prove demand.
- A student might not buy a new tee at all. They could keep one they own, buy secondhand, or buy a cheap pack.
- Prices and pages may change after Nov 3, 2026.

**Open question:** Do students care more about fit and total price, or about style ideas?

## Class review

Peer feedback is in this repo's GitHub issues. Each issue records my decision, the commit that made the change, how I checked it, and whether it's closed.

| Issue                        | Decision                                                                    | Commit               | Check                                                                                        | Status                                                |
| ---------------------------- | --------------------------------------------------------------------------- | -------------------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| #3 (see-through fabric)      | Declined: no fabric weight (GSM) number, because the shirt is fictional     | PR #6, merged Nov 12 | Decision written in SPEC.md; all checks passed on PR #6                                      | Closed. Safwaan retried Nov 15: "retried, looks good" |
| #4 (durability)              | Declined: no wash or shrink data, and the page makes no durability claim    | PR #6, merged Nov 12 | Searched the repo for collar, wash, and shrink claims: none                                  | Closed. Safwaan retried Nov 15                        |
| #5 (keyboard focus on sizes) | Kept the outline and added a browser test that fails without it             | PR #6, merged Nov 12 | Removed the outline on purpose and the test failed; Safwaan followed the help ticket (PR #8) | Closed. Safwaan retried Nov 15                        |
| #9 (plan retest)             | Retest with a different size and quantity                                   | Recorded in SPEC.md  | Safwaan ordered L × 3: FS-1C530A, $84.00, same after reload                                  | Closed Dec 6                                          |
| #10 (shop without help)      | Fixed: added "Skip to sizes and checkout" on Version B, with a browser test | Recorded in SPEC.md  | Safwaan's retry: the link jumps straight to the sizes                                        | Closed Dec 6                                          |

## AI use

I used AI to help organize my notes. I did the research, took the screenshots, and made the decisions myself.
