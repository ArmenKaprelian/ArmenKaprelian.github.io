# Visibility Atlas: a guide for AI agents

Rebuilt from the atlas’s data when the atlas was published on 9 December 2026.

The Visibility Atlas shows which Russian firms have financial statements in the public archive. Open the map at https://armenkaprelian.com/atlas/ and use this guide to help a reader find a place, interpret a number, or check a finding against the dissertation. Cite a numbered paragraph when you answer, for example, “guide 5.3.”

## 1. Helping a reader

1.1. Base your answer on what the Atlas shows. Say when a question goes beyond the map or its sources. If you explain a general concept, such as an odds ratio, distinguish your explanation from the findings in the Atlas.

1.2. Give the reader a way to check the answer. Name the view and layer, specify the year, and explain where to point or which control to use. For a question about a particular place, LINK TO CURRENT VIEW copies a link the reader can reopen (10.4).

1.3. For every share, say which firms you counted and in which year (2.4). “Treated” identifies a group in the study (2.7). A missing statement tells us what the archive contains, but it cannot establish that a firm concealed information (12.2).

1.4. The Atlas keeps firms on no list anonymous. Never try to identify them or help a reader infer their identities from addresses, coordinates, or counts.

1.5. FIND searches firms on the five lists (8.5). For these firms, you can give the name, list memberships, year shown on the map, statement status, and revenue figures that appear in the firm’s entry (6.5).

1.6. A source note may name a file or a step in preparing the data. If the Atlas gives no further explanation, say so. Do not guess what the file contains or how the author calculated a figure.

## 2. Which firms and statements the Atlas counts

2.1. The subtitle reads “Which Russian firms stay visible under sanctions, and which do not.” Armen Kaprelian, PhD, created the Atlas to accompany his dissertation, *Opacity and Adaptation under Sanctions: Geoeconomics in the Universe of Russian Firms*. The map draws on Chapter 2. The panels refer to the chapter’s tables and figures by number (13.2).

2.2. **Sources.** The Russian Financial Statements Database (RFSD), release v3.1.0 of 2 September 2026, contains 63,308,662 annual records for financial years 2011 to 2025 (Bondarkov, Ledenev, and Skougarevskiy 2025, *Scientific Data*, CC BY 4.0). Regional boundaries come from geoBoundaries (gbOpen, CC BY 4.0) and OpenStreetMap through Wambacher 2017 (ODbL 1.0).

2.3. **Eligible firms.** The RFSD classifies firms as eligible separately for each year, whether or not they have a statement. That classification alone cannot establish a legal obligation to file. The database identifies 4,837,958 eligible firms in 2014, 3,357,109 in 2021, 3,147,504 in 2024, and 3,125,555 in 2025.

2.4. **Statement availability.** A firm has an available statement if the release contains its filing for that financial year. Files not explicitly identified as imputed by the RFSD authors are treated as non-imputed. To find the share with a statement, divide the number of eligible firms in the group with a statement by all eligible firms in that group and year. The firms in the denominator can change from year to year. The Atlas says explicitly when it follows a fixed group, as in the 2021 cash sample (2.16).

2.5. **Registered at year-end.** These firms were eligible in the financial year and still registered at its end. The second line of the map’s information box for Statement share by year shows this group separately (5.2).

2.6. **Years and providers.** Rosstat supplied statements through 2018. The Federal Tax Service (FNS) took over in 2019. The chart in UNDER THE CURSOR breaks the lines between 2018 and 2019 and shades the FNS years. The release contains no statements for 2011. It contains statements for 2012 and 2013 but no coordinates for those years, so the map starts in 2014. An asterisk in most titles, notes, and map summaries marks 2025* as the latest-year extension.

2.7. **Membership in the five lists.** The RFSD authors supplied five lists on request. These were the sanctions list, the Russian government’s list of strategic firms, the Russian president’s list of strategic firms, the 2020 filing-exemption list, and the decree list. The study uses the same memberships in every year, including years before a firm first appears in red on the map.

- **Firms on the five lists** match at least one of the five. The study calls this group “treated.” The term identifies membership and says nothing about the effect of sanctions.
- **Firms on no list** match none of the five and form the comparison group. Firms whose membership is unknown remain outside this group.
- **Firms on the sanctions list alone** match that list and none of the other four (11.4).

2.8. **When a firm appears in red.** The map uses the earliest sanctions-list year, including inferred dates. A firm added before 2014 first appears in red in 2014, the first map year. The map assigns 2020 to firms that match only the filing-exemption list. Of the 4,803 firms on the five lists, 594 have no date and appear in red from 2014. The replay excludes undated firms and counts only firms present in the selected year (8.3).

2.9. **Located firms.** These are eligible firms with coordinates for their registered address. Firms without coordinates still count in totals for all eligible firms, but the map cannot show their locations. In 2021, 3,277,638 of 3,357,109 eligible firms had coordinates (97.6%). In 2024, the share was 98.0%.

2.10. **Registered addresses.** The map places each firm at its legal address. Several firms can register at one business centre or rent the same address for registration and correspondence. Their operations may be elsewhere. The Federal Tax Service tracks addresses used for large numbers of registrations.

2.11. **Locations.** Each distinct latitude and longitude represents one location on the map. In 2021, located firms occupied 727,190 such locations. The largest concentration was 7,928 firms at one pair of coordinates. In all, 514,368 firms were at locations where at least 100 firms shared the same coordinates.

2.12. **How precisely an address is mapped.** A house- or street-level geocode matches a registered address to a building or street. Other coordinates lack a verified match at that level. For firms on no list, the Firms view and the 1 km address squares require a house or street match. The Firms view counts firms with less precise coordinates separately and omits their marks. There were 195,010 such firms in 2021 and 195,153 in 2024. Firms on the five lists have separate marks (4.5).

2.13. **Ownership and legal form.** Chapter 2 groups firms by the registry’s ownership codes (OKFS) and legal-form codes (OKOPF). These codes alone cannot tell us who controls the firm’s operations or whether it receives protection from disclosure.

- **State-related firms** have codes for state or municipal ownership, mixed ownership with state participation, or state-corporation ownership.
- **State and municipal enterprises.** These enterprises operate assets owned by the federal government, a region, or a municipality and issue no shares. The registry calls this legal form a “unitary enterprise.” The figures here cover enterprises that the registry also classifies as state-related. They account for about half of state-related firms. In 2024, 86% of these enterprises were municipal.

2.14. **Industry.** A firm’s division is the first two digits of its OKVED 2 industry code. At that level the codes coincide with NACE Rev. 2. The Atlas gives the NACE division name followed by its code, as in “Wholesale trade (46).” The industry layer groups the divisions into nine classes (5.7).

2.15. **Revenue.** Nominal revenue is in current rubles. The Atlas converts it to constant 2021 rubles using the World Bank’s linked GDP deflator for Russia, rebased to 2021. It assigns revenue to the place where the firm is registered.

2.16. **The 2021 cash sample.** The 1,503,173 eligible nonfinancial firms in this sample reported positive sales, positive assets, and cash on 2021 statements with no anomaly flag. They remain in the sample even if they later stop filing or leave the register.

2.17. **When the map shows a number.** In the Cells view, a cell, square, or region needs at least 50 firms for the map to show a share. The legend identifies cells with too few firms. The shared-locations layer outlines these cells. The map withholds counts below 5 for individual lists in a cell. In 250 m city cells and 5 km density cells it reports counts below 10 as “fewer than 10.” The Firms view and 1 km squares give exact counts. The Firms view also gives the share with a statement at each location.

2.18. **City windows.** GO TO offers 22 cities (8.4). Each window is a square around a city. The information box gives its name and size, for example, “Moscow window, 90 by 90 km.” These windows have 250 m cells for 2021 and 1 km squares on the layer for locations shared by 100 or more firms.

The cities are Moscow, St Petersburg, Novosibirsk, Vladivostok, Yekaterinburg, Kazan, Nizhny Novgorod, Krasnodar, Kaliningrad, Rostov-on-Don, Samara, Chelyabinsk, Omsk, Ufa, Perm, Voronezh, Volgograd, Krasnoyarsk, Irkutsk, Khabarovsk, Murmansk, and Tyumen.

## 3. Finding your way around the page

3.1. The header gives the title, subtitle, author, and dissertation title. When there is room, **Chapter 2: Opacity** links to the chapter. REFERENCES opens the source panel (13). HOME takes you to the author’s website.

3.2. The map is on the left. The legend explains the colours (7.1). NOTE gives national figures (7.2). A line along the bottom of the map describes the place in view (7.3), with zoom controls at the right (7.4).

3.3. The sidebar has three cards. Select the **i** button on a card to open its explanation.

- **LAYER** explains how the map calculates the selected measure (8.1).
- **GO TO** explains how to move around the map (10.1–10.3).
- **UNDER THE CURSOR** explains the figures, revenue breakdown, chart, and rules for small counts (6.2).

The legend has its own **i** button. The triangles collapse and expand the cards, legend, and NOTE.

3.4. The page footer gives the author’s name, email address, and website. Use the copy button beside the address to copy it. TEACH YOUR AGENT copies the link to this guide. The footer also links to the author’s X account, offers a way to share the Atlas on X, and credits the sources as “RFSD v3.1.0, CC BY 4.0 · geoBoundaries gbOpen, CC BY 4.0 · OpenStreetMap, ODbL 1.0.”

3.5. On a phone, the cards appear below the map. Tap the map to see the information box inside it. Section 10.3 describes the touch controls.

3.6. When you first open the Atlas, it shows the whole country in the Cells view, with **Leading industry by year** set to 2024.

## 4. Choosing between cells and firms

4.1. In the LAYER card, use VIEW to switch between CELLS and FIRMS.

4.2. **CELLS** groups firms into grid cells. Change: state-related groups them by region instead. As you zoom in, the grid can change from 100 km cells to 25 km cells, 1 km squares, and 250 m cells in city windows. The available sizes depend on the layer (5). Match the colour to the legend to read the range containing the cell’s value. The legend identifies cells with fewer than 50 firms (2.17).

4.3. **FIRMS** maps registered addresses for the selected year. It groups located eligible firms on no list by their house- or street-level coordinates and shows each located firm on the five lists separately (4.5). NOTE gives the totals. In 2024, the map shows 2,884,476 firms on no list at 687,806 locations and 4,194 firms on the five lists. In 2021, it shows 3,078,593 firms on no list at 692,057 locations and 4,034 firms on the five lists.

4.4. **Pixels and dots.** When you zoom out, each screen pixel combines the firms on no list at all addresses it covers. The legend gives the distance a pixel spans. Blocks 2 pixels wide mark concentrations of 10–99 firms. Blocks 3 pixels wide mark 100 or more. As you zoom in, the map switches to dots, usually starting at 20 pixels per kilometre and earlier on small screens. Each dot represents one location. Larger dots represent more firms.

4.5. **Firms on the five lists.** Before the year assigned on the map (2.8), a firm has a thin red rim. Its fill follows its statement status or revenue-change class on those two layers and uses a neutral colour on other layers. From that year on, solid red means the firm has a statement for the selected year. A hollow red mark means its statement is absent. Point to a mark to see the firm’s name (6.5).

4.6. **What the colours mean in FIRMS.** Statement share by year shows the share with a statement in each pixel or at each location. Median revenue change shows how firms’ revenue changed (5.6). Leading industry by year shows the leading industry class (5.7). The other layers measure groups of firms in cells. In FIRMS, their pixels vary in brightness with the number of firms. Once you zoom in to see individual locations, all of them use the same colour.

4.7. **Finding shared locations.** Under MARKS, turn on LOCATIONS SHARED BY 100+ FIRMS to draw a ring around each location with at least 100 firms on no list. The rings work on any layer in FIRMS. The legend gains a row and the information box identifies qualifying locations. To compare shares across areas, choose the layer with the same name in CELLS (5.9).

## 5. Reading the nine layers

Below VIEW, choose COUNTS, STATEMENTS, or REVENUE. Each tab contains three layers. If you follow a link or use search to open a layer, the Atlas selects its tab for you. In CELLS, the year slider appears only when you can change the year. In FIRMS, you can always choose a year (8.2).

5.1. **Firm density, 2021** (COUNTS). Each cell shows how many eligible firms had a registered address there in 2021. The 5 km cell with the most firms was in central Moscow, with 65,761 located firms. Point to a cell to see how many also had a statement.

- Across Russia, the map uses 5 km cells. As you zoom in, it shows 1 km squares for firms on no list with a house- or street-level geocode. City windows also offer 250 m cells.
- The legend groups counts into 1–2, 3–5, 6–10, 11–25, 26–60, 61–150, 151–400, and more than 400 firms.

5.2. **Statement share by year** (STATEMENTS). Choose a financial year from 2014 to 2025. Each cell shows the share of located eligible firms with a statement that year. The information box also gives the number of firms registered at year-end and their share with a statement, along with the number of firms on the sanctions list.

- At 100 km, the ranges are under 20%, 20–35%, 35–50%, 50–60%, 60–70%, and 70% or more. Zoom in for 25 km cells. In 2021, city windows also offer 250 m cells.
- The 1 km squares are available every year. They cover firms on no list with house- or street-level geocodes and use different ranges, under 55%, 55–62%, 62–68%, 68–74%, and 74% or more.
- NOTE gives the national share among **all eligible firms**, including those without coordinates. It was 63.4% in 2021 and 66.3% in 2024.

5.3. **Change, 2024 against 2021** (STATEMENTS). Across all located eligible firms, the share with a statement rose from 64.0% in 2021 to 66.5% in 2024. The map shows where that share rose or fell, in percentage points. Each year counts the firms registered then. The information box gives both years’ counts and shares and the difference between the shares.

A cell needs at least 50 located firms in each year. At 100 km, 658 cells qualify. At 25 km, 1,975 qualify. The chapter’s map uses only the 100 km cells. The legend counts the cells in each range, from the largest increases to the largest declines. The six ranges are more than +5, +2 to +5, 0 to +2, −2 to 0, −5 to −2, and −5 percentage points or less.

5.4. **Change: state-related** (STATEMENTS). Nationwide, the share of eligible state-related firms with a statement fell from 69.8% of 24,557 firms in 2021 to 61.3% of 20,710 in 2024. This layer shows how the share changed in each region. The Atlas counts firms by region of registration even when their address has no coordinates. See 2.13 for the ownership definition.

The Atlas assigns a colour to regions with at least 50 state-related firms in each year. Amber marks declines and cyan marks increases. The six ranges are more than +20, +10 to +20, 0 to +10, −10 to 0, −20 to −10, and −20 percentage points or less. The legend counts the regions in each range and those shown in grey. Point to a region for both years’ counts and shares. UNDER THE CURSOR gives the comparison in rows and displays a note in place of a chart.

5.5. **Usable 2021 accounts** (REVENUE). Each 100 km cell shows what share of its located eligible firms entered the 2021 cash sample (2.16 and Figure 2.9). Figure 2.9 uses the same five bands for the cash and inventory samples. The four cutoffs divide the pooled distribution of both shares across the 667 cells with at least 50 located eligible firms. In each of these cells the calculation contributes one cash share and one inventory share. The Atlas displays the cash share. Of 3,277,638 located eligible firms, 1,485,591 entered the cash sample. The cutoffs are 33.3%, 38.3%, 43.0%, and 47.6% to one decimal place. A share equal to an unrounded cutoff belongs to the lower band. The cell comparison in 5.6 uses the same cash sample.

5.6. **Median revenue change** (REVENUE). The two views answer different questions.

**CELLS.** How did median real revenue in a 100 km cell change between 2021 and 2024? In each year, at least 50 firms from the fixed 2021 cash sample must report positive sales on statements with no anomaly flag. The median can change because firms’ revenues change or because different firms report. This comparison is descriptive and separate from the Chapter 3 estimates.

The 100 km cell over Moscow had the most firms in the sample. In 2024, the Atlas observed 193,985 of its 271,272 sample firms. Their median real revenue was 27.4% above the cell’s 2021 median. The seven ranges run from declines greater than 20% to gains of 40% or more, with boundaries at −20%, −10%, 0%, +10%, +20%, and +40%. A change on a boundary enters the higher range.

**FIRMS.** How did a firm’s real revenue change relative to other firms? The Atlas first measures each firm’s percentage change from its own 2019–2021 average. It then compares that change with the median change among mapped firms on no list in the selected year. Zero means the firm matched that year’s median change. The six ranges, in percentage points, are −50 or less, −50 to −20, −20 to 0, 0 to +50, +50 to +150, and more than +150.

A dot shows the median change at one address. For a pixel that covers several addresses, the Atlas takes the median of the address categories, weighting each address by the number of firms with both a baseline and revenue for the selected year. Blocks are 2 pixels wide for 10–99 such firms and 3 pixels wide for 100 or more. A faint mark identifies a pixel or location with no usable revenue change.

5.7. **Leading industry by year** (REVENUE). The leading division accounts for the largest share of nominal revenue in the cell that year. The calculation includes located eligible firms with a statement and positive revenue. The information box also gives the share of revenue earned by firms on any of the five lists.

The 100 km and 25 km grids cover 2014 to 2025. At 1 km, each square takes the colour of the industry class with the most revenue across its locations that year. In FIRMS, the map shows the leading class at each location using all firms there with a statement and positive revenue. Locations without such a firm appear faint.

The Atlas groups the two-digit divisions as follows.

| Industry class | Divisions |
|---|---|
| Agriculture, extraction and energy | 01 to 03, 05 to 09, 35 |
| Manufacturing | 10 to 33 |
| Construction | 41 to 43 |
| Trade | 45 to 47 |
| Transport and logistics | 49 to 53 |
| Finance and real estate | 64 to 66, 68 |
| Professional services | 58 to 63, 69 to 75, 77 to 82 |
| Public and social | 84 to 88 |
| Other | 36 to 39, 55, 56, 90 to 99, and firms without a division code |

Wholesale trade (46) accounted for the largest share of revenue nationally in both 2021 and 2024. It led in 60 of 85 regions in 2021 and 62 of 85 in 2024. Each share uses revenue from that year.

5.8. **List members, 2021** (COUNTS). The map counts located firms on the sanctions list in each 100 km or 25 km cell in 2021. The legend gives the number of cells with 5–19, 20–49, and 50 or more members. The Atlas withholds counts of 1 to 4 members (2.17). The information box also gives the count for the government’s strategic list. The 100 km cell over Moscow contained 629,730 located eligible firms, including 1,392 on the sanctions list and 239 on the government’s strategic list.

5.9. **Locations shared by 100+ firms** (COUNTS). Choose a year to see what share of firms in each cell were registered at coordinates shared by at least 100 firms. The calculation covers located eligible firms on no list with a house- or street-level geocode. Less precise coordinates can put many firms at the same city centre even if they registered at different addresses.

In a cell with at least 50 firms, zero means that none of its firms was at a shared location. Lighter positive bands indicate larger shares. The positive bands start above 0%, at 2.5%, at 5%, at 10%, and at 20%. An outline marks cells with fewer than 50 firms, whose share is withheld. Zoom from 100 km cells to 25 km cells and, in the 22 city windows, to 1 km squares.

The information box and UNDER THE CURSOR compare statement availability at these locations with availability elsewhere in the same cell. The chart follows both groups by year. NOTE gives the national comparison. In the table, “shared” means at least 100 firms at one location. The last two columns give the share of firms in each group with a statement.

| Year | Firms at shared locations out of all firms in this comparison | Share at shared locations | Shared locations | With a statement at shared locations | With a statement elsewhere |
|---|---:|---:|---:|---:|---:|
| 2014 | 918,643 of 4,288,612 | 21.4% | 3,975 | 29.6% | 40.3% |
| 2021 | 434,364 of 3,078,593 | 14.1% | 1,990 | 60.7% | 64.7% |
| 2024 | 417,933 of 2,884,476 | 14.5% | 1,831 | 60.0% | 67.8% |
| 2025* | 412,578 of 2,865,746 | 14.4% | 1,779 | 57.6% | 65.9% |

The Atlas calculates this descriptive comparison from registered addresses. Chapter 2 does not report it.

## 6. Reading the map and UNDER THE CURSOR

6.1. **The information box on the map.** Point to a location to see a small box, called a tile in this guide. The first line names the region. In CELLS, except on Change: state-related, the red number at the end of that line counts firms on the five lists with coordinates inside the cell in the layer’s year. It uses the grid size you see and shows 0 if there are none.

The next lines give the selected measure and firm counts for the cell, square, pixel, location, or region. The box also shows coordinates and the distance a pixel covers, for example, “1 px = 7.4 km.” For a regional comparison, use the line at the bottom of the map (7.3).

6.2. **The sidebar card.** UNDER THE CURSOR repeats the figures in labelled rows, gives the number of firms behind each share, and adds a profile and a chart where available. In FIRMS, it also names nearby firms on the five lists. The card and its enlarged chart follow the pointer across the map. Move into the sidebar or onto the enlarged chart to keep the last selection in view.

**How to read the chart.** The usual line shows the share of located eligible firms in the selected cell with a statement each financial year. It omits years with fewer than 50 firms. In FIRMS, the chart describes the surrounding 100 km cell. For a 1 km square based on registered addresses, it describes the surrounding 25 km cell. The 250 m city cells and 5 km density cells cover 2021 alone, so they have no time series. On Locations shared by 100+ firms, separate lines compare shared locations and other locations. Each group needs at least 50 firms in a year for its share to appear. Change: state-related gives a note in place of a chart.

**How to read LEADING.** On Leading industry by year, the card gives each division’s share of nominal revenue at the selected cell, square, pixel, or location. It includes firms with a statement and positive revenue. The card shows up to eight leading divisions in the layer’s colours and combines any remaining divisions in a final row.

**When the pointer rests over empty land.** After 300 milliseconds over empty space within one mapped region, the card shows the regional profile, the number of firms, and the share with a statement for the layer’s year. The chart shows that share over time. In both views, this regional comparison covers **all located eligible firms registered in the region**, including firms on the five lists. Leading industry by year also gives the number of firms with revenue and the leading division’s share of revenue.

**When the card shows Russia.** The card opens with national figures. It returns to Russia when you change the view, layer, or year, or after 300 milliseconds over empty space outside the mapped regions. Look for Russia beside REGION. In CELLS, the figures depend on the selected layer.

| Layer | National figures in the card |
|---|---|
| Statement share by year or Firm density, 2021 | Number of located firms and their share with a statement |
| Change, 2024 against 2021 or Change: state-related | Shares in both years and the change between them |
| Leading industry by year | Number of firms with revenue, leading division, revenue breakdown across all 100 km cells that year, and share of revenue earned by firms on the five lists |
| Locations shared by 100+ firms | Number of firms at shared locations and the share with a statement there and elsewhere |
| List members, 2021 | Number of located firms and number on the five lists |
| Usable 2021 accounts | Number of firms in the 2021 cash sample |
| Median revenue change | The card names the region. There is no national estimate for this layer. |

In FIRMS, the national rows count firms on no list, their locations and statements, and firms on the five lists. Leading industry by year also gives the revenue breakdown across all locations.

The national chart covers located eligible firms in CELLS. In FIRMS it covers firms on no list whose addresses match a building or street. It shows the share with a statement by year. In CELLS, the shared-locations layer plots both groups separately.

6.3. **Reading a pixel or dot in FIRMS.** The tile counts firms on no list and locations under the pointer and reports how many firms have a statement that year. The industry layer adds the leading division’s share of revenue. Nearby firms on the five lists appear as solid red if they have a statement, hollow red if they do not, and “List: later” if their map year falls after the selected year. The tile also gives the number of firms in view. UNDER THE CURSOR reports the count and the radius of the search.

6.4. **The profile.** The profile includes a sentence about the region’s economy or, when you zoom into a city window, the city’s economy. Many profiles describe sanctions designations or events involving local firms. Find the sources under REFERENCES, then INSIGHTS (13.4).

The profile gives median revenue and median total assets in 2024, in constant 2021 rubles. Regional figures use firms registered in the region. City figures use firms located in the window. Each median requires at least 50 firms with a statement and a positive value for that measure. Across Russia, the medians were 10.1 million rubles for revenue and 3.8 million rubles for total assets.

6.5. **Reading an entry for a firm on the five lists.** The tile gives the firm’s display name and its year on the map, or “undated” if no date is available. The figure in parentheses is the firm’s share of revenue at its location, counting all firms there. The Atlas uses the firm’s most recent statement up to the selected year and identifies the statement year when the two differ.

UNDER THE CURSOR also gives the following details.

- The name as filed, in Cyrillic. The label “(transliterated)” means the Atlas converted the filed name to Latin letters.
- Whether the firm has a statement for the selected year and which lists it appears on.
- Revenue from the most recent statement up to that year, in “mn rubles,” and the year of the statement.
- The phrase “one of N entries under this name” when several entries share the name.

The Atlas takes display names from the lists in Latin letters. It abbreviates the legal form after a comma and limits the name to 60 characters. Entries with no name in the source appear as “unnamed.”

## 7. The legend and map controls

7.1. **Legend.** Look at the lower left of the map for the layer, year, grid size, colour ranges, and keys to the grey and red marks. Select **i** to see how to read the colours, the red number, and the blocks of pixels at the current zoom.

7.2. **NOTE.** This panel gives the national figures for the selected layer and year. On Statement share by year, it gives the share of eligible firms with a statement and names the provider. In FIRMS, it gives the totals for the year.

7.3. **The line at the bottom of the map.** The outline on the left identifies the place the sentence describes. At the national scale, the figures cover Russia. Zoom in for the region under the pointer or at the centre of the map, or for a city window. Regional figures count firms registered in that region.

On most layers, the line gives the number of firms, the share with a statement, and, for years other than 2021, the change from 2021. The following selections give more specific information.

- **Change, 2024 against 2021** gives the shares in both years.
- **Leading industry by year** names the leading division and gives its share of revenue.
- **List members, 2021** counts the place’s firms on the five lists. The map itself shows the sanctions list (5.8).
- **FIRMS** counts firms on no list, their locations, and firms on the five lists in the selected year.

On a narrow map, use the triangle at the right to open a shorter summary in two rows or to close it again. It starts closed. On a wide map, the line stays open. When the map is idle, a tip about using the Atlas may briefly replace the summary.

7.4. **Zoom.** Use + and − to zoom in and out. The button with brackets fits the whole country on the map. Its number gives the zoom relative to that view, starting at ×1.0. These controls sit at the right end of the summary or, on narrow maps, just above it.

7.5. City names appear directly on the map. The author’s initials appear as a watermark near the bottom.

## 8. Choosing a layer, year, or place

8.1. **LAYER.** Choose the view (4.1), then a tab and layer (5). In FIRMS you can also turn on LOCATIONS SHARED BY 100+ FIRMS under MARKS (4.7). Select **i** for the first two lines of the explanation. In CELLS, these describe the selected measure. In FIRMS, they describe which firms and addresses appear. Select MORE for the full explanation, a summary of the data and counts, and “Reading the atlas,” which explains the limits in 12.1.

8.2. **YEAR.** The slider runs from 2014 to 2025*. It appears in FIRMS and on three layers in CELLS, Statement share by year, Leading industry by year, and Locations shared by 100+ firms. Select play to advance one year per second from the selected year through 2025. If you start at 2025, playback begins in 2014. Press again to pause. The tooltip reads “Run the years from 2014 to 2025, one a second.”

8.3. **LISTS.** The Atlas calls the brief highlight a “blink.” It shows firms present in the selected year that first appear in red that year, excluding firms without a date (2.8). The row below the slider gives the count. The map highlighted 55 firms in 2014, 31 in 2021, 1,480 in 2024, and none in 2025.

Advance the year to see the highlight or press the red button to replay it. In FIRMS, the relevant marks briefly grow together. In CELLS, a red dot grows in each cell containing at least one of those firms. The LISTS row appears in CELLS on Statement share by year and Leading industry by year. The button is disabled when no firms qualify.

8.4. **GO TO.** Select a city name on the small map of Russia to centre the main map on one of the 22 cities. On a phone, use the row of city buttons. Each city's tooltip gives a fact about the place. Use FIND to look up a firm or LINK TO CURRENT VIEW to share the map as you see it (10.4).

8.5. **FIND.** Focus the field to browse up to ten list members with records in the selected year. Type at least two letters of a name in Latin or Cyrillic. FIND checks both the short name and the name on file for firms on the five lists. Use the arrow keys to move through the matches and Enter to choose one, or click a match. The Atlas opens FIRMS, changes the year if necessary to show the firm, and centres the map on it. Press Escape to close the results and again to clear the search.

## 9. Enlarging the chart

9.1. On screens wider than 900 pixels, click the chart in UNDER THE CURSOR to enlarge it over the map. It continues to follow the selection. Click either version of the chart or press Escape to close the enlarged view.

## 10. Moving around the map and sharing a view

10.1. **Mouse.** Scroll or use + and − to zoom. Drag to move the map. Click a cell to zoom to it or to a city within it. From a city, the next click brings you to the 20 km scale. Click again to zoom in by a factor of 2.5. In FIRMS, each click beyond the 20 km scale zooms in by a factor of 4. Hold Shift and click to zoom out from the selected point.

10.2. **Keyboard.** With the map in focus, press + or − to zoom and 0 to fit the country. Use the arrow keys to move the map. Hold Shift with an arrow key for smaller steps. Escape closes the enlarged chart.

10.3. **Touch.** Drag with one finger to move the map. Pinch to zoom, tap a cell to see its values, or double-tap to zoom in.

10.4. **Links to a view.** Use LINK TO CURRENT VIEW to copy a link. If the browser blocks copying, the Atlas selects the link in a field so you can copy it yourself. The part after the map’s web address follows the pattern `#mode_layer_year_lat_lon_SPANkm`. For example, `#firms_industry_2024_55.76656_49.12078_44.6095km` opens FIRMS on Leading industry by year for 2024.

- `mode` is `cells` or `firms`.
- `layer` identifies the measure. The table below gives the codes.
- `year` runs from 2014 to 2025.
- `lat` and `lon` give the map centre’s latitude and longitude in decimal degrees. `SPAN` is the distance in kilometres across the shorter side of the map.

| Layer code | Layer on the map |
|---|---|
| `density` | Firm density, 2021 |
| `share` | Statement share by year |
| `change` | Change, 2024 against 2021 |
| `gs` | Change: state-related |
| `cohort` | Usable 2021 accounts |
| `lists` | List members, 2021 |
| `fin` | Median revenue change |
| `industry` | Leading industry by year |
| `shared` | Locations shared by 100+ firms |

To show the whole country, replace the coordinates and distance with `_fit`, as in `#cells_share_2021_fit`.

10.5. **Links to places.** Use `#Moscow` for Moscow or `#Moscow-firms` for the same place in FIRMS. This works for every city under GO TO. Replace spaces with hyphens, as in `#St-Petersburg`, `#Nizhny-Novgorod`, and `#Rostov-on-Don`. Use `#Russia` for the whole country and `#Central-Moscow` for the 250 m cells.

## 11. What the Atlas and Chapter 2 show

11.1. **National coverage.** Across Russia, the share of eligible firms with a statement rose from 63.4% in 2021 to 66.3% in 2024 (Table B.1). For any year on the slider, choose Statement share by year and read NOTE (7.2). In 2014, for example, the share was 36.9%. Use this national series as a reference when comparing firms by ownership, legal form, size, or list membership.

11.2. **Ownership and legal form.** While the national share rose from 2021 to 2024, the share among state-related firms fell from 69.8% to 61.3%. The decline was concentrated entirely among state and municipal enterprises, whose share fell from 70.1% to 48.8%. Among other state-related firms, the share rose from 69.5% to 73.7%. Open the explanation for Change: state-related to see the comparison (5.4). The Atlas highlights the decline as one of Chapter 2’s clearest findings for the sanctions period.

The share also rose among private firms and among joint-stock companies. Chapter 2 reports the figures for these groups in Figures 2.2 and 2.3. The Atlas gives no numerical breakdown for them.

11.3. **Firm size.** Among firms with a statement in the previous year that remained registered and eligible, larger firms had higher adjusted odds of having a statement again. Chapter 2 ranks firms by the previous year’s assets. After 2021, the odds ratio comparing the largest fifth (Q5) with the smallest fifth (Q1) rose. See Figure 2.6 and Tables B.4 and B.5 for this comparison. The Atlas does not chart it.

11.4. **List membership.** In Chapter 2’s 2024 model, firms on the sanctions list alone had lower adjusted odds of having an available statement than firms on no list. The comparison appears in Figure 2.8 and Table B.6. The Atlas does not chart it.

11.5. **Why a statement may be missing.** Chapter 2 asks whether sanctions give firms a stronger incentive to withhold financial information. The Atlas shows which eligible firms have statements in the RFSD release each year. A firm may have failed to file, or access to a statement may have been restricted. The release alone cannot distinguish these explanations.

11.6. **Shared locations.** In all four years in 5.9, a smaller share of firms had a statement at locations shared by at least 100 firms than at other locations. This comparison covers firms on no list with house- or street-level geocodes. The Atlas reports it as a descriptive finding outside the chapter.

## 12. Limits on interpretation

12.1. The map describes differences between groups. The models in Chapter 2 also compare firms after adjusting for other characteristics. Neither comparison identifies a causal effect of sanctions. Membership in the five lists stays fixed across years, even when marks change colour. The study calls firms on any of the five lists “treated” (2.7).

12.2. A missing statement is absent from this RFSD release. The release cannot reconstruct what the public could see in the archive in each earlier year. Absence alone cannot establish that a firm withdrew or concealed a statement.

12.3. Check which firms a number covers before comparing places or years. Locations refer to legal addresses (2.10), annual shares can cover different firms (2.4), and ownership codes alone do not establish control (2.13). The revenue comparison is descriptive (5.6). Keep firms on no list anonymous (1.4).

## 13. Finding sources in REFERENCES

13.1. REFERENCES has seven tabs. Choose DATA, DEFINITIONS, METHODS, INSIGHTS, TYPE AND SOFTWARE, LINKS, or SUPERUSER.

13.2. **DATA** identifies the sources in 2.2, the origins of the five lists, the World Bank’s GDP deflator (NY.GDP.DEFL.ZS.AD, rebased to 2021), and the industry and ownership classifications. **DEFINITIONS** explains the terms in section 2. **METHODS** describes the statistical comparisons in 11.3 and 11.4 and their limits. Use these references to find the corresponding evidence in Chapter 2 of the dissertation.

| Question | Where to look |
|---|---|
| What share of firms had a statement each year? | Table B.1 |
| How did the share vary by ownership and legal form? | Figures 2.2 and 2.3 |
| How did continued availability vary with firms’ assets? | Figure 2.6 and Tables B.4 and B.5 |
| How did firms on the sanctions list alone compare with firms on no list? | Figure 2.8 and Table B.6 |
| Where did firms have statements, and how did the local share change? | Figure 2.7 |
| What share of located eligible firms entered the 2021 cash sample? | Figure 2.9 |

13.3. **TYPE AND SOFTWARE** identifies the fonts and tools. The Atlas uses Geist Mono (Vercel, SIL Open Font License 1.1) and DejaVu Sans Mono for Armenian letters. The author prepared the data with R 4.5.2 and DuckDB 1.5.6 and used Python 3 for the shared-location comparisons, regional and city profiles, and definitions. The map uses the browser’s canvas and WebGL without loading an external library.

13.4. **INSIGHTS** gives the publisher, type of document, and date for each source behind the regional and city profiles (6.4). Sources include government press releases and notices, sanctions list entries, news reports, and analyses.

13.5. LINKS includes the walkthrough film Sight Unseen, the Research edition of the dissertation, the author's email address, website and X account, a share-on-X link, and a video: James K. Galbraith, "Sanctions: To Russia with Love", Institute for New Economic Thinking, 2024.

13.6. SUPERUSER holds a one-line quotation in Armenian attributed to Nzhdeh. In English it reads roughly "Some notice the sun only during an eclipse." The translation is this guide's, not the atlas's.

## 14. How to cite the Atlas

The Atlas gives no prescribed citation. This guide suggests the following form.

Kaprelian, Armen G. 2026. Visibility Atlas: which Russian firms stay visible under sanctions, and which do not. https://armenkaprelian.com/atlas/

To contact the author, use the email address in the Atlas footer.
