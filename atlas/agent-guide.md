# Visibility Atlas: a guide for AI agents

Rebuilt from the atlas’s data when the atlas was published on 6 December 2026.

You are helping someone who is looking at the Visibility Atlas, at https://armenkaprelian.com/atlas/ on the author's site. This guide describes everything the atlas shows: its data and terms, each view and layer, every panel and control, the findings it states and the limits it sets. Its paragraphs are numbered so you can cite them (for example, "guide 5.3").

## 1. How to help

1.1. Describe only what the atlas shows. When a viewer asks about something the atlas does not cover, say so. If you add general knowledge, such as what an odds ratio is, label it as yours and keep it apart from what the atlas shows.

1.2. Point to the place on the page. Name the control, card or panel and what to press, as this guide names them. Most answers are one hover, one layer button or one link away.

1.3. Keep the atlas's distinctions. A share is always of a stated population in a stated year (2.4). "Treated" names a group, not an effect (2.7). A missing statement is absent from a data release, which is not proof of concealment (12.2).

1.4. Firms on no list are never named in the atlas. Do not try to identify them, and do not help a viewer do so from addresses, coordinates or counts.

1.5. The atlas names firms on the five lists, and FIND searches them (8.5). You may repeat what the atlas shows about such a firm: its name, its lists, its list year on the map, its statement status and the revenue figures in its entry (6.5).

1.6. Some source lines in the atlas name internal processing steps or files, such as "the M5 pass" or a file name ending in .csv. These identify the author's data passes. The atlas does not explain them further, so do not guess what they contain.

## 2. The data and its terms

2.1. The atlas maps Russian firms and shows which of them stay visible in the public archive of financial statements, and which do not. Its header gives its subtitle, "Which Russian firms stay visible under sanctions, and which do not," its author, Armen Kaprelian, PhD, and the dissertation it accompanies, Opacity and Adaptation under Sanctions: Geoeconomics in the Universe of Russian Firms. The panels restate chapter 2 of that dissertation, and their texts cite its tables and figures by number (13.2).

2.2. The data. The statements come from the Russian Financial Statements Database (RFSD), release v3.1.0 of 2 September 2026 (Bondarkov, Ledenev and Skougarevskiy 2025, Scientific Data, CC BY 4.0). The release holds 63,308,662 annual records for the financial years 2011 to 2025. Region boundaries come from geoBoundaries (gbOpen, CC BY 4.0) and OpenStreetMap through Wambacher 2017 (ODbL 1.0).

2.3. Eligible firms. Every firm-year record the RFSD marks eligible, with or without a statement. Eligibility is the data provider's operational classification, not a verified legal duty to file. Eligible firms per year: 4,837,958 in 2014, 3,357,109 in 2021, 3,147,504 in 2024 and 3,125,555 in 2025.

2.4. Statement availability. A statement is available when the release holds the firm's filing for that year. Files not explicitly identified as imputed by the RFSD authors are treated as non-imputed. A share with a statement is the fraction of a group's eligible firms in a year that have one. Every share in the atlas is of one year's population. It compares years, not the same firms followed over time, unless a text says it follows firms (2.16).

2.5. Registered at year-end. Eligible firms that are also registered at the end of the financial year. It is the second population in the national chart (9.3) and the second line of the Statement share tile (5.2).

2.6. Providers and years. Rosstat supplied the statements before 2019 and the Federal Tax Service (FNS) supplies them from 2019. The national chart shades the FNS years and breaks its lines between 2018 and 2019. 2011 has no statements. 2012 and 2013 have statements but no coordinates, so the map starts in 2014. 2025 is the flagged latest-year extension, written 2025* in most titles, notes and the context line.

2.7. The five sources are the sanctions list, the Russian government's list of strategic firms, the Russian president's list of strategic firms, the 2020 filing-exemption list, and the decree list. The RFSD's authors provided them on request. They are fixed memberships, not dated designations: a firm on a list stays in the group in every year.
- Firms on the five lists (treated): firms on at least one list. "Treated" names the study's group, not an effect.
- Comparison group: firms with no match on any of the five lists.
- Firms whose membership is unknown are kept apart from the comparison group.
- Sanctions list only: firms matched to the sanctions list and none of the other four (9.2).

2.8. List years on the map. The map uses the earliest sanctions-list year, including inferred dates. Earlier years are shown from 2014. The map assigns 2020 to filing-exemption-only matches and shows other undated matches in red from 2014. The replay button excludes undated matches and counts only firms present in the selected year. Of the 4,803 firms on the lists, 594 are on lists without dates and are red from 2014.

2.9. Located firms. Eligible firms whose registered address has map coordinates. Unlocated firms stay in the counts but are not drawn. 97.6% of eligible firms are located in 2021 (3,277,638 of 3,357,109) and 98.0% in 2024.

2.10. Registered addresses. Every location in the atlas is a registered legal address. A registered address can be a business centre or an address rented for registration and correspondence, so several firms can share one. The Federal Tax Service tracks mass-registration addresses.

2.11. Coordinate pairs. The distinct coordinates of geocoded registered addresses. In 2021 the located firms sit at 727,190 pairs. The most shared pair holds 7,928 firms, and 514,368 located firms sit at pairs shared by 100 or more.

2.12. Geocode levels. A house- or street-level geocode matches an address to a building or a street. Other geocodes are coordinates without a verified house or street match. The Firms view and the 1 km squares draw only firms on no list with house- or street-level geocodes. In the Firms view, firms with other geocodes are counted and not drawn: 195,010 in 2021 and 195,153 in 2024.

2.13. Ownership and legal form come from the registry's codes (OKFS and OKOPF), grouped as the chapter groups them.
- State-related firms: ownership code for state or municipal ownership, mixed ownership with state participation, or state-corporation ownership.
- State and municipal enterprises: These enterprises operate assets owned by the federal government, a region, or a municipality and issue no shares. The registry calls this legal form a “unitary enterprise.” The group shown here includes those also recorded as state-related. They are about half of the state-related firms, and 86% of those shown were municipal in 2024.
- The codes do not establish operational control or disclosure protection.

2.14. Industry. Firms are classed by division, the two-digit OKVED 2 code, which is identical to NACE Rev. 2 at two digits. The atlas uses NACE Rev. 2 division names and shows the code in brackets, as in "Wholesale trade (46)." The industry layer groups divisions into nine classes (5.7).

2.15. Revenue. Nominal revenue is in current rubles. Real revenue is in constant 2021 rubles, deflated by the World Bank's linked GDP deflator for Russia, rebased to 2021. Revenue is counted where a firm is registered.

2.16. The 2021 cash sample. The sample contains 1,503,173 eligible nonfinancial firms whose unflagged 2021 statements report positive sales, positive assets, and cash. Firms remain members if they later stop filing or leave the register.

2.17. The 50-firm support rule and disclosure. In the Cells view a share is shown only for cells, squares and regions with 50 or more firms. Those with fewer are grey. List counts under 5 in a cell are not shown. Counts under 10 in the 250 m city cells and the 5 km density cells are banded: they read "fewer than 10." The Firms view and the 1 km squares show exact counts, and the Firms view shows each coordinate pair's own share.

2.18. The 22 city windows are square areas around the cities under GO TO (8.4): Moscow, St Petersburg, Novosibirsk, Vladivostok, Yekaterinburg, Kazan, Nizhny Novgorod, Krasnodar, Kaliningrad, Rostov-on-Don, Samara, Chelyabinsk, Omsk, Ufa, Perm, Voronezh, Volgograd, Krasnoyarsk, Irkutsk, Khabarovsk, Murmansk and Tyumen. The tile names the window and its size, as in "Moscow window, 90 by 90 km." Inside them the atlas has 250 m cells for 2021 and, on the shared-pairs layer, 1 km squares.

## 3. The page

3.1. The header gives the title, the subtitle, the author line and the dissertation's title. Where it has room it also gives the chapter the atlas belongs to, "Chapter 2: Opacity," a link to that chapter on the author's site. REFERENCES at its right opens the reference panel (13), and HOME beside it leads to the author's site.

3.2. The map fills the left. Over it sit the legend (7.1), the revenue mix box on the industry layer (7.2), the NOTE (7.3), the zoom buttons (7.5), and along its bottom edge the context line (7.4), the map's footer, with the zoom buttons at its right end (7.5).

3.3. The side column holds six cards: LAYER (8.1), GO TO (8.4), UNDER THE CURSOR (6.2), ADJUSTED ODDS RATIOS FOR STATEMENT AVAILABILITY (9.2), NATIONAL AVAILABILITY BY YEAR (9.3) and GROUPS, 2021 TO 2024 (9.4). Each card's i button opens its reading text. On the three chart cards it gives what the chart shows, its findings, the question behind it and its source. On LAYER it opens the METHOD text (8.1), on GO TO the instructions for moving the map (10.1 to 10.3), and on UNDER THE CURSOR an account of its rows, chart and disclosure rules. The legend and the mix box have i buttons of their own. The triangle buttons collapse the cards, the legend, the mix box and the NOTE.

3.4. The footer holds the author's name, the email address with a copy button, TEACH YOUR AGENT, which copies the link to this guide, a link to the author's website, buttons for the author's X account and for sharing on X, and the data credit line: "RFSD v3.1.0, CC BY 4.0 · geoBoundaries gbOpen, CC BY 4.0 · OpenStreetMap, ODbL 1.0."

3.5. On a phone the cards stack below the map, the hover tile docks inside the map, and the map takes touch gestures (10.3).

3.6. The atlas opens in the Cells view on Leading industry by year, 2024, with the whole country in view.

## 4. The two views

4.1. VIEW, at the top of the LAYER card, switches between CELLS and FIRMS.

4.2. The Cells view aggregates firms into grid cells, or into regions on the state-related layer. The grid gets finer as you zoom in. Depending on the layer, it runs from 100 km cells at the country scale to 25 km cells closer in, then 1 km squares, and 250 m cells inside the city windows. Section 5 gives each layer's grids. A cell's colour is its value in the legend's classes. Grey means fewer than 50 firms (2.17).

4.3. The Firms view draws the firms themselves at their registered addresses, year by year. It draws every located eligible firm on no list with a house- or street-level geocode, grouped by coordinate pair, and every located firm on the five lists as a red mark (4.5). The note gives the year's totals: in 2024, 2,884,476 firms on no list at 687,806 coordinate pairs and 4,194 firms on the five lists. In 2021 the totals are 3,078,593 firms at 692,057 pairs and 4,034 firms on the lists.

4.4. Pixels and dots. Below 20 px per km of map, each screen pixel sums the firms on no list at the addresses inside it. The legend states the pixel's size at the current zoom. Blocks of 2 and 3 px mark pixels with 10 and 100 or more firms. Past 20 px per km the map draws dots: each dot is one coordinate pair, and larger dots hold more firms.

4.5. The red marks show firms on the five lists. Before the list year shown it is a grey mark with a red rim. From that year it is solid red if it has a statement for the year shown, and hollow red if it has none. Hover a red mark for the firm's name (6.5).

4.6. What colours the Firms view. On Statement share by year it is the share of the firms in each pixel or at each pair with a statement that year. On Median revenue change it is the firm-level revenue class (5.6). On Leading industry by year it is the leading class (5.7). On the other layers the Firms view shows firm counts by brightness, and its legend says the layer is a cell layer. At dot zoom those layers draw every coordinate pair in one colour.

4.7. In the Firms view a toggle under the label MARKS, also named LOCATIONS SHARED BY 100+ FIRMS, draws a ring around each coordinate pair shared by 100 or more firms, on any layer. It adds a row to the legend and a line to the tile at such a pair. It is not the Cells-view layer of the same name (5.9).

## 5. The nine layers

The LAYER card groups the layers under three tabs in a row under VIEW, COUNTS, STATEMENTS and REVENUE: the pressed tab shows its three layers, and a layer chosen by a link or the search opens its tab. Some layers show a fixed year or comparison and hide the year row. The others follow the year slider (8.2).

5.1. Firm density, 2021 (COUNTS, fixed to 2021). Located eligible firms at registered addresses per cell in 2021. Grids: 5 km cells across the country, 1 km squares closer in (firms on no list with a house- or street-level geocode), and 250 m cells in the city windows. Classes: 1–2, 3–5, 6–10, 11–25, 26–60, 61–150, 151–400 and more than 400 firms. The tile also gives the cell's firms with a 2021 statement. The busiest 5 km cell, over central Moscow, holds 65,761 located firms.

5.2. Statement share by year (STATEMENTS, follows the slider, 2014 to 2025). The share of located eligible firms with a statement, per cell and year. Grids: 100 km cells, 25 km cells closer in, 1 km squares from the address files for every year, and 250 m cells in the city windows for 2021. Classes at 100 km: under 20%, 20–35, 35–50, 50–60, 60–70 and 70% or more. The 1 km squares use their own classes (under 55%, 55–62, 62–68, 68–74 and 74% or more) and count only firms on no list with house- or street-level geocodes. The tile adds the cell's firms registered at year-end and their share, and the cell's sanctions-list members. The note gives the national figure: 63.4% of eligible firms in 2021 and 66.3% in 2024.

5.3. Change, 2024 against 2021 (STATEMENTS, fixed). The change in the located share with a statement, in percentage points, in 100 km cells with 50 or more located firms in both years. Six classes at ±2 and ±5 points: more than +5, +2 to +5, 0 to +2, −2 to 0, −5 to −2 and −5 or less. The legend gives each class's count of cells. 658 cells qualify at 100 km. Across all located firms, the share with a statement moves from 64.0% in 2021 to 66.5% in 2024. Closer in, 25 km cells follow the same rule (1,975 cells). The atlas notes that the chapter's figure shows only the 100 km cells. Each year counts the firms registered then, not the same firms. The tile gives both years' counts and shares and the change.

5.4. Change: state-related (STATEMENTS, fixed). The change in the share of eligible state-related firms (2.13) with a statement, 2024 against 2021, by region. Firms are counted in the region where they are registered, located or not. A region is classed only where 50 or more state-related firms are registered in both years. Amber regions lost availability among state-related firms and cyan regions gained it, in classes of 10 percentage points: more than +20, +10 to +20, 0 to +10, −10 to 0, −20 to −10 and −20 or less. The legend gives each class's count of regions and the count of grey regions. Nationally the share falls from 69.8% of 24,557 firms in 2021 to 61.3% of 20,710 in 2024. The layer shows where in the country the decline sits. The tile gives both years' counts and shares. Under the cursor shows no chart on this layer.

5.5. Usable 2021 accounts (REVENUE, fixed to 2021). The share of a cell's located eligible firms that entered the 2021 cash sample (2.16 and Figure 2.9). Five classes, pooled over the supported cells: 5–33%, over 33–38, over 38–43, over 43–48 and over 48–68%. 100 km cells only. The next layer (5.6) uses the same cohort.

5.6. Median revenue change (descriptive) (REVENUE, fixed). The Cells view compares each cell's 2024 median real revenue with its 2021 median. Each year must have at least 50 cohort firms with positive sales from unflagged statements. Classes: more than +20%, +10 to +20, 0 to +10, −10 to 0, −20 to −10 and −20% or less. 100 km cells only. The median can change as firms' revenues change and as different firms report. Its source line says it is "Not a Chapter 3 estimate." In the 100 km cell over Moscow, the one with the most cohort firms, 193,985 of 271,272 cohort firms are observed in 2024, and their median real revenue is 27.4% above the cell's 2021 median.
In the Firms view, each firm's percentage change in real revenue from its own 2019–2021 average is measured relative to the median change among mapped firms on no list that year. The classes are −50% or less, −50 to −20, −20 to 0, 0 to +50, +50 to +150 and more than +150%. A dot shows the median change at its address. A pixel shows the median address class, weighted by the number of firms with both a baseline and revenue for the selected year. Coloured blocks are 2 px wide for 10–99 such firms and 3 px for 100 or more. The faint background counts all mapped firms on no list.

5.7. Leading industry by year (REVENUE, follows the slider). Per cell and year, the division with the largest share of nominal revenue among located eligible firms with a statement and a positive revenue value. The tile gives the share of the cell's revenue accounted for by firms matched to any of the five lists. Grids: 100 km and 25 km cells for 2014 to 2025, and 1 km squares for every year, coloured by the class with the largest revenue at their coordinate pairs. In the Firms view the colour is the leading class at each coordinate pair, over every firm there with a statement and a positive revenue value. Pairs without one are faint. The nine classes and their divisions:
- Agriculture, extraction and energy: 01 to 03, 05 to 09, 35
- Manufacturing: 10 to 33
- Construction: 41 to 43
- Trade: 45 to 47
- Transport and logistics: 49 to 53
- Finance and real estate: 64 to 66, 68
- Professional services: 58 to 63, 69 to 75, 77 to 82
- Public and social: 84 to 88
- Other: 36 to 39, 55, 56, 90 to 99, and firms without a division code
Wholesale trade (46) leads nationally and in 60 of 85 regions in 2021 and 62 of 85 in 2024. Shares are within the year.

5.8. List members, 2021 (COUNTS, fixed to 2021). Located members of the sanctions list per cell in 2021, at 100 km and 25 km. Classes: 5–19, 20–49 and 50 or more members, with each class's count of cells in the legend. Cells with 1 to 4 members show no count (2.17). The tile also gives the cell's members of the government strategic list. Example: the 100 km cell over Moscow holds 1,392 sanctions-list members and 239 government strategic list members among 629,730 located eligible firms.

5.9. Locations shared by 100+ firms (COUNTS, follows the slider). The share of a cell's firms registered at coordinate pairs shared by 100 or more firms, among located eligible firms on no list with a house- or street-level geocode, the Firms view's population. Firms with other geocodes are left out, since a shared city-centre coordinate is not a shared registration. Darker cyan means more of the cell's firms are at such pairs. Classes: none, under 2.5%, 2.5–5, 5–10, 10–20 and 20% or more. Grids: 100 km cells at the country scale, 25 km cells closer in and 1 km squares inside the 22 city windows. The tile and Under the cursor compare the share with a statement at the shared pairs and elsewhere in the cell, and the card's chart plots both by year. National figures from the note:
- 2014: 918,643 of 4,288,612 such firms (21.4%) at 3,975 shared pairs, 29.6% with a statement against 40.3% elsewhere
- 2021: 434,364 of 3,078,593 (14.1%) at 1,990 pairs, 60.7% against 64.7%
- 2024: 417,933 of 2,884,476 (14.5%) at 1,831 pairs, 60.0% against 67.8%
- 2025*: 412,578 of 2,865,746 (14.4%) at 1,779 pairs, 57.6% against 65.9%
The atlas computes this comparison from its address files. The chapter does not report it, and it is descriptive.

## 6. Hovering: the tile and Under the cursor

6.1. The tile. Hovering the map opens a tile at the cursor. Its first line names the region and, in the Cells view on every layer but Change: state-related, ends with a red number: the firms on the five lists present in the layer's year at coordinates inside the hovered cell, counted at the cell's own size. A cell without them shows 0. The next lines give the layer's values for the cell, square, pixel, pair or region, with counts of firms. Then come the coordinates and the pixel size ("1 px = 7.4 km"). The tile gives the values of the cell, square or pixel. The region's own figures appear on the context line (7.4).

6.2. UNDER THE CURSOR repeats the tile's values as labelled rows and adds a chart and the profile. The card and its enlarged chart update as the pointer crosses each cell. When the pointer enters the sidebar or the enlarged chart, both keep showing the last cell crossed. In the Firms view it also lists the firms on the five lists nearby. Every share comes with its count of firms. The chart plots the share of located eligible firms with a statement in that cell by financial year, leaving out years with fewer than 50 firms. On a 1 km square it plots the surrounding 25 km cell. The 1 km city cells plot 2019 to 2024. The 250 m cells and the 5 km density cells carry 2021 only and have no chart. On the shared-pairs layer it plots the firms at shared pairs against those elsewhere. The state-related layer shows a note in place of a chart.

6.3. In the Firms view the tile describes the pixel or pair at the cursor: its firms on no list and their coordinate pairs, how many have a statement that year, on the industry layer the leading division's share of revenue there, and the firms on the five lists nearby, split into red (with a statement), hollow (without) and "List: later" (the map’s list year is later than the slider year). A line gives the firms in view. Under the cursor gives their count and the radius it searched.

6.4. The profile. For a region, or a city window when zoomed into one, the panel gives one sourced sentence on its economy, then the medians of revenue and total assets in 2024, in constant 2021 rubles, of firms registered in the region (or located in the window) with a statement and a positive value, where 50 or more firms. For Russia as a whole the medians are 10.1 million rubles of revenue and 3.8 million of total assets. Many sentences concern sanctions designations and other events involving firms in the region. Their sources appear by region and window under REFERENCES, INSIGHTS (13.4).

6.5. A firm on the five lists. The tile gives the firm's display name, its list year on the map ("undated" for lists without dates) and, in brackets, its share of the revenue of every firm at its coordinate pair, from its most recent statement up to the year shown. The year is named when it is not the slider's year. Under the cursor adds:
- the name as filed, in Cyrillic
- "(transliterated)" where the atlas transliterated the filed name into Latin letters
- whether it has a statement for the year shown
- its lists
- its revenue from its most recent statement up to the year shown, in "mn rubles", with that statement's year
- "one of N entries under this name" where several entries share the name
Display names come from the list files, in Latin letters, with the legal form abbreviated after a comma and cut at 60 characters. A few firms on the lists have no name in the list files and appear as "unnamed."

## 7. The map's overlays

7.1. The legend (bottom left of the map) gives the layer's title with its year and grid, its classes, and the grey and red keys. Its i button shows the reading side: how the colour, the red number and the pixel blocks are read at the current zoom.

7.2. REVENUE MIX appears on Leading industry by year. It gives the revenue mix of what lies under the cursor, or of the whole view when the cursor is off the map. It shows each division's share of nominal revenue among firms with a statement and a positive revenue value, the eight largest divisions and then the rest, in the industry layer's colours. Its first line says what it sums: 100 km cells, 1 km squares or coordinate pairs in view.

7.3. NOTE states the layer's national figures for the year shown, such as the year's share with a statement and the data provider, or the Firms view's totals.

7.4. The context line runs along the bottom of the map as its footer, with the outline of the place it describes at its left and the zoom buttons (7.5) at its right end. It gives one sentence about the place under the camera for the layer and year shown: the country at the national view, the region under the cursor or at the map's centre, or a city window when zoomed into one. On most layers the sentence gives the place's firms and its share with a statement, and in years other than 2021 the change against 2021. On Change, 2024 against 2021 it gives the shares in 2021 and 2024, on Leading industry by year the leading division and its share of revenue, on List members, 2021 how many of the place's firms are on the five lists, and in the Firms view the year's firms on no list, their coordinate pairs and the firms on the lists. A region's figures count the firms registered in the region. On a narrow map, such as a phone's, the line starts collapsed, opens in two rows with a shorter sentence, and the triangle at its right end collapses it. On a wider map it is always shown. Once in a while, when nothing moves, a tip on using the page takes its place.

7.5. The zoom buttons, at the right end of the context line (in a column above it on a narrow map): + and − zoom, and the bracket button fits the country. The ×1.0 readout gives the zoom relative to that fit.

7.6. City names are printed on the map. A watermark of the author's initials sits near the bottom of the map.

## 8. The LAYER and GO TO cards

8.1. LAYER holds VIEW (4.1), the layer buttons in their groups (section 5), the Firms view's PAIRS SHARED BY 100+ toggle (4.7) and the year row. Its i button shows the first two lines about the current layer or, in the Firms view, about the firms and addresses shown. MORE opens the full explanation, a summary of the data and counts, and "Reading the atlas", the rules restated in 12.1.

8.2. The year row appears for the layers that follow the slider (5.2, 5.7, 5.9) and in the Firms view. The slider runs from 2014 to 2025*. The play button steps the years forward one a second from the year shown to 2025, starting from 2014 if the year shown is 2025, and pauses on a second press. Its tooltip reads "Run the years from 2014 to 2025, one a second."

8.3. The LISTS row under the year slider shows how many firms are in that year’s blink, 55 in 2014, 31 in 2021, 1,480 in 2024 and none in 2025. The red button replays the blink. In the Firms view, those firms’ red marks briefly swell together. Stepping the year forward also highlights the firms that turn red in the new year. In the Cells view, a red dot swells in each cell holding one or more of those firms. The row appears on two Cells layers, Statement share by year and Leading industry by year. The button is disabled in years with no such firms.

8.4. GO TO holds FIND, a minimap of Russia whose city labels fly to the 22 cities (on a phone, a row of city buttons takes its place), and LINK TO CURRENT VIEW, which copies a link to the view on screen. Each city's tooltip gives a fact about the place.

8.5. FIND searches the firms on the five lists by name, in Latin or Cyrillic letters. Arrow keys move through the matches, and Enter or a click chooses one. The atlas then switches to the Firms view, moves to a year in which the firm is present if needed, and flies to it. Escape closes the list, then clears the text.

## 9. The chart cards

9.1. On screens wider than 900 px, a click on any chart in the column, the Under the cursor chart included, enlarges it over the map. A click or Escape puts it back.

9.2. ADJUSTED ODDS RATIOS FOR STATEMENT AVAILABILITY. Two panels show adjusted odds ratios from the chapter's binary logit models with industry, region, legal-form and ownership fixed effects and year effects. Both logarithmic axes span 0.3 to 5, with ticks at 0.5, 1, 2 and 4. Each reference line reads '1 = equal odds'. Values below 1 mean lower adjusted odds than the reference group, and values above 1 mean higher odds. Whiskers show 95% confidence intervals, with standard errors clustered by industry and region. The upper panel covers firms that had a statement the year before and remained registered and eligible. Each year, firms are ranked by their preceding-year total assets, from Q1 (smallest) to Q5 (largest). The lower panel covers eligible firms in the annual list membership model.
- Q5 (largest) vs Q1 compares the odds of having a statement again the following year in the largest and smallest asset quintiles (Table B.4). Dots for 2020 to 2024 fall between 3 and 4, highest in 2022 and 2023.
- Q2 vs Q1 compares the second asset quintile with the smallest in the same years and sample. Dots are near 2, without whiskers.
- Sanctions list only compares the odds of an available statement for firms on the sanctions list alone with those for firms on none of the five lists (Figure 2.8 and Table B.6). Dots for 2019 to 2024 start above 1, fall below 1 in 2021 and reach their lowest level in 2024.
The chart prints no values. Read levels from its axis and do not quote exact ratios beyond those in the card's text.
In 2014–2018 and 2020–2024, larger firms had higher adjusted odds of having a statement again the following year. Compared with 2021, the Q5 vs Q1 odds ratio was 13.1% higher in 2022 (95% confidence interval, 6.2% to 20.4%) and 9.2% higher on average in 2023–2024 (95% confidence interval, 2.0% to 16.9%). Excluding wholesale trade reduced the estimated increase for 2023–2024. Among eligible firms in the 2024 model, firms on the sanctions list alone had 43% lower adjusted odds of an available statement than firms on no list (95% confidence interval, 10% to 64% lower).

9.3. NATIONAL AVAILABILITY BY YEAR. The share of firms with a statement by financial year, 2012 to 2025*, for two populations: the year's eligible firms and those of them registered at year-end (Table B.1). The FNS years from 2019 are shaded, and the lines break between 2018 and 2019. On Statement share by year and Leading industry by year, a dashed line marks the year shown. The chart prints its end values: eligible 64.3% and registered 72.1% in 2025*. The NOTE on Statement share by year gives the eligible share for each year on the slider, for example 36.9% in 2014, 63.4% in 2021 and 66.3% in 2024.

9.4. GROUPS, 2021 TO 2024. The share of eligible firms with a statement in 2021 and 2024, by ownership and legal form, with the change in percentage points (the column header reads "change (pp)"):
- joint-stock companies: 73.0% to 78.2%, +5.2
- private firms: 64.2% to 67.2%, +3.0
- state-related firms: 69.8% to 61.3%, −8.5
- state and municipal enterprises: 70.1% to 48.8%, −21.3
The state and municipal enterprises shown here are about half of the state-related firms and carry the whole decline. The other state-related firms rise, from 69.5% to 73.7%. The visible note explains their public ownership and absence of shares, and gives the municipal share. The card's i text adds that the declines are concentrated in 2024 (Figures 2.2 and 2.3).

## 10. Driving the atlas

10.1. Mouse. Scroll, or the + and − buttons, to zoom. Drag to pan. A click on a cell flies to it, or to its city if the cell holds one. From a city a click goes to the 20 km scale, then 2.5 times closer. In the Firms view, clicks past the 20 km scale zoom 4 times closer. Shift+click zooms back out from the point.

10.2. Keys, with the map focused: + and − zoom, 0 fits the country, and the arrows pan (Shift with an arrow pans in smaller steps). Escape puts an enlarged chart back.

10.3. Touch. Drag with one finger, pinch to zoom, tap a cell for its values, and double-tap to zoom.

10.4. View links. A view's address ends in a fragment of the form #mode_layer_year_lat_lon_SPANkm, for example #firms_industry_2024_55.76656_49.12078_44.6095km.
- mode: cells or firms
- layer: density, share, change, gs (Change: state-related), cohort, lists, fin (Median revenue change), industry or shared (Locations shared by 100+ firms)
- year: 2014 to 2025
- then the centre's latitude and longitude in decimal degrees, and the span in km across the map's shorter side
The ending _fit in place of the coordinates fits the country, as in #cells_share_2021_fit. LINK TO CURRENT VIEW copies such a link.

10.5. City anchors. #Moscow opens the Moscow view and #Moscow-firms the same in the Firms view. Every city under GO TO works the same way, with hyphens for spaces (#St-Petersburg, #Nizhny-Novgorod, #Rostov-on-Don). #Russia fits the country, and #Central-Moscow opens the 250 m cells.

## 11. Findings as the atlas states them

11.1. National availability rises from 63.4% of eligible firms in 2021 to 66.3% in 2024 (Table B.1). This series is the national level against which the group, size and list comparisons are read.

11.2. Groups. From 2021 to 2024 availability falls among state-related firms, all of it among the state and municipal enterprises shown here, and rises among private firms and joint-stock companies (9.4). The atlas calls these population comparisons the chapter's clearest findings on the sanctions period. It says the chapter's opacity model organizes them without predicting them.

11.3. Size. Among firms that had a statement the year before and remained registered and eligible, larger firms had higher adjusted odds of having a statement again. The Q5 vs Q1 odds ratio rose after 2021 (9.2).

11.4. The lists. See the 2024 adjusted odds comparison in 9.2 (Figure 2.8 and Table B.6). The atlas calls this comparison the most direct test of the chapter's opacity prediction: under the chapter's assumptions, firms exposed to sanctions value withholding more.

11.5. The chapter asks whether sanctions increase the incentive to withhold financial information. The national chart measures statement availability in the RFSD release among all eligible firms and among eligible firms registered at year-end. A statement may be absent for several reasons, including a failure to file or a restriction on public access.

11.6. Shared registrations. In the four years quoted in 5.9, firms at coordinate pairs shared by 100 or more firms have a statement less often than firms elsewhere. The atlas computes this itself and marks it as descriptive, outside the chapter.

## 12. What not to infer

12.1. The atlas's reading rules, as the METHOD text states them: descriptive associations, not causal effects. Absence from the archive is not withdrawal or concealment. The lists are fixed memberships, not dated designations. "Treated" names the study's group, not an effect. Every finding in section 11 is a descriptive or conditional association, so do not present a difference between groups as an effect of sanctions.

12.2. A missing statement is absent from the RFSD release. The release does not recover the public archive as it stood in each year, so absence is not proof that a firm withheld or withdrew a statement.

12.3. The other limits are stated where they apply: locations are registered legal addresses (2.10), annual shares compare each year's population (2.4), ownership codes do not establish control (2.13), Median revenue change is descriptive (5.6), and firms on no list are never named (1.4).

## 13. REFERENCES

13.1. REFERENCES has seven tabs: DATA, DEFINITIONS, METHODS, INSIGHTS, TYPE AND SOFTWARE, LINKS and SUPERUSER.

13.2. DATA gives the sources in 2.2, the five lists' provenance, the GDP deflator (World Bank, NY.GDP.DEFL.ZS.AD, rebased to 2021) and the industry and ownership classifications. DEFINITIONS gives the terms in section 2. METHODS names the chapter (chapter 2 of the dissertation in 2.1) and the tables and figures behind the panels: Table B.1 (availability), Figures 2.2 and 2.3 (groups), Figure 2.6 and Tables B.4 and B.5 (asset quintiles), Figure 2.8 and Table B.6 (sanctions list), Figure 2.7 (statement availability on the map), and Figure 2.9 (entry into the 2021 cash sample). It also restates the models (9.2) and that they give associations, not effects.

13.3. TYPE AND SOFTWARE: Geist Mono (Vercel, SIL Open Font License 1.1), DejaVu Sans Mono for Armenian letters, data passes in R 4.5.2 and DuckDB 1.5.6, with Python 3 for the shared pairs, the insights and the definitions. The page draws with the browser's canvas and WebGL and loads no outside library.

13.4. INSIGHTS lists the sources of each region's and city window's profile sentence (6.4) by publisher, type and date: government press releases and notices, sanctions list entries, news reports and analyses.

13.5. LINKS includes the walkthrough film Who stays visible?, the Research edition of the dissertation, the author's email address, website and X account, a share-on-X link, and a video: James K. Galbraith, "Sanctions: To Russia with Love", Institute for New Economic Thinking, 2024.

13.6. SUPERUSER holds a one-line quotation in Armenian attributed to Nzhdeh. In English it reads roughly "Some notice the sun only during an eclipse." The translation is this guide's, not the atlas's.

## 14. How to cite

The atlas gives no citation form. This guide suggests:

Kaprelian, Armen G. 2026. Visibility Atlas: which Russian firms stay visible under sanctions, and which do not. https://armenkaprelian.com/atlas/

To contact the author, use the email address shown in the atlas's footer.
