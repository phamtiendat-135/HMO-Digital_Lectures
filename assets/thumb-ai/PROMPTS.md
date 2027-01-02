# Prompt tạo ảnh thu nhỏ HMO

Các ảnh dùng bảng màu HMO và là minh họa định tính. Hình học được giản lược hoặc phóng đại để đọc được ở kích thước thu nhỏ. Pillow đổi kích thước và nén ảnh sang WebP.

## luc-tao-trieu.webp

**Công cụ tạo** · ImageGen.

**Đối chiếu vật lý** · Hai múi triều cân bằng đối diện nhau trên trục Trái Đất – Mặt Trăng. Múi phía xa nằm đối diện múi hướng về Mặt Trăng.

**Prompt tạo ảnh**

```text
Create one finished 4:3 landscape thumbnail for a university oceanography lecture collection. Match this series art direction: refined scientific editorial illustration, clean sculptural forms and subtly shaded surfaces, crisp edges, very low texture, generous negative space, beautifully composed, full bleed. HMO palette: deep Ink #0F1E3A and Navy #0A2E5C for the vignetted background, Ocean #1B4E8F and luminous Sky #60C0F0 for primary forms, pale blue highlights, restrained Orange #F07800 only as a focal accent. Make the phenomenon legible at thumbnail size. All content comfortably within the frame. Absolutely no text, digits, labels, glyphs, arrows, icons, symbols, axes with ticks, logos, watermarks, maps, outlines of continents or real coastlines. Use invented geometric landforms only when required. The image depicts a qualitative physical teaching model. Astronomical view with one rounded fully ocean-covered blue Earth centered slightly left and one smaller cratered warm-white Moon to its right. Show a SINGLE continuous transparent sky-blue water envelope gently elongated along the horizontal Earth–Moon line, with TWO clearly visible symmetric ocean bulges, one toward the Moon on the right and one directly opposite on the left. The circular solid planet remains circular and visible through this envelope, which hugs the planet at top and bottom. Exaggerate equally both lobes for legibility. No rings around Earth, connecting marks or other planets. Use orange only as subtle right hand rim light on the Moon.
```

## kenh-sofar.webp

**Công cụ tạo** · ImageGen.

**Đối chiếu vật lý** · Các tia âm uốn về vùng có tốc độ âm cực tiểu, đổi hướng ở phía trên và phía dưới rồi cắt lại trục kênh.

**Prompt tạo ảnh**

```text
Create one finished 4:3 landscape thumbnail for a university oceanography lecture collection. Match this series art direction: refined scientific editorial illustration, clean sculptural forms and subtly shaded surfaces, crisp edges, very low texture, generous negative space, beautifully composed, full bleed. HMO palette: deep Ink #0F1E3A and Navy #0A2E5C for the vignetted background, Ocean #1B4E8F and luminous Sky #60C0F0 for primary forms, pale blue highlights, restrained Orange #F07800 only as a focal accent. Make the phenomenon legible at thumbnail size. All content comfortably within the frame. Absolutely no text, digits, labels, glyphs, arrows, icons, symbols, axes with ticks, logos, watermarks, maps, outlines of continents or real coastlines. Use invented geometric landforms only when required. The image depicts a qualitative physical teaching model. Side-on deep-ocean cutaway with a subtle upper water surface and a dark deep bottom. A long, pale blue slender horizontal band at intermediate depth represents the sound-speed minimum. A tiny amber light source at that depth near the left sends out smooth luminous sound-ray traces at shallow up and down launch angles. Rays travel continuously left to right, curve smoothly back toward the band at their upper and lower turning points, cross and recross it, confined to the interior, with no reflections against either the surface or seabed. The strongest traces are cyan and one is warm orange. Keep the seven-tenths center of the composition quiet and clear. This is refraction of sound, so neither bubbles nor wave crests follow these curves.
```

## hat-nuoc-quay-vong.webp

**Công cụ tạo** · Vẽ lại bằng mã (Python/Pillow), tệp `tools/anh-bia/hat-nuoc-quay-vong.py`. Chạy lại tệp này để tạo đúng ảnh.

**Đối chiếu vật lý** · Sóng nước sâu tuyến tính: đường kính quỹ đạo ở mặt nước bằng độ cao sóng H; bán kính giảm theo e^(−kz) với k = 2π/L, gần bằng 0 ở độ sâu nửa bước sóng (e^(−π) ≈ 0,04). Mọi hạt trong cùng một cột thẳng đứng cùng pha. Độ dốc H/L ≈ 0,12, dưới giới hạn vỡ khoảng 1/7.

**Prompt tạo ảnh (bản cũ, đã thay)** · Ảnh tạo theo prompt dưới đây vẽ quỹ đạo ở mặt lớn hơn nhiều so với độ cao sóng nên đã được thay bằng ảnh vẽ bằng mã.

```text
Create one finished 4:3 landscape thumbnail for a university oceanography lecture collection. Match this series art direction: refined scientific editorial illustration, clean sculptural forms and subtly shaded surfaces, crisp edges, very low texture, generous negative space, beautifully composed, full bleed. HMO palette: deep Ink #0F1E3A and Navy #0A2E5C for the vignetted background, Ocean #1B4E8F and luminous Sky #60C0F0 for primary forms, pale blue highlights, restrained Orange #F07800 only as a focal accent. Make the phenomenon legible at thumbnail size. All content comfortably within the frame. Absolutely no text, digits, labels, glyphs, arrows, icons, symbols, axes with ticks, logos, watermarks, maps, outlines of continents or real coastlines. Use invented geometric landforms only when required. The image depicts a qualitative physical teaching model. A cutaway side view of a deep-water wave train. Across the upper third show a smooth regular blue sinusoidal water surface, with a slightly warm light on the leading right-hand crest. Under one part of the wave, show five bright amber suspended tracer droplets, each with one smooth nearly circular faint cyan persistent exposure trail centered locally. Arrange the trace centers down a single vertical column as depth increases, with visibly smaller separate circular loops the deeper they lie. The top loop is immediately below the surface. The tracer dots are attached to their own loops. Keep the rest of the open water spacious, and omit a seabed from the frame. No detached circles or bubbly water.
```

## song-than-hut-chim.webp

**Công cụ tạo** · ImageGen.

**Đối chiếu vật lý** · Mảng đại dương chúi xuống dưới mảng phía bờ. Biến dạng đáy biển làm dịch chuyển cột nước, và đỉnh sóng dồn cao khi đi qua thềm lục địa nông.

**Prompt tạo ảnh**

```text
Create one finished 4:3 landscape thumbnail for a university oceanography lecture collection. Match this series art direction: refined scientific editorial illustration, clean sculptural forms and subtly shaded surfaces, crisp edges, very low texture, generous negative space, beautifully composed, full bleed. HMO palette: deep Ink #0F1E3A and Navy #0A2E5C for the vignetted background, Ocean #1B4E8F and luminous Sky #60C0F0 for primary forms, pale blue highlights, restrained Orange #F07800 only as a focal accent. Make the phenomenon legible at thumbnail size. All content comfortably within the frame. Absolutely no text, digits, labels, glyphs, arrows, icons, symbols, axes with ticks, logos, watermarks, maps, outlines of continents or real coastlines. Use invented geometric landforms only when required. The image depicts a qualitative physical teaching model. Create a clean scientific side section of a fictional subduction zone and coast. Open ocean at left; continental shelf and low coast on the right. A darker oceanic plate advances from the left and bends DOWN beneath the overlying continental plate toward the lower right. The shallow part of the plate interface is subtly picked out in orange, below a small broad uplift of the overlying seafloor near the trench. The blue water surface carries a low, broad smooth dome over deep water, and a distinctly higher, narrower but still smooth wave crest above the shallowing shelf toward the right, without a curling breaker. The black-blue geological cross section fills the bottom third. Keep shoreline imaginary and unrecognizable. Readable separated water, individual plate bodies and air.
```

## bien-dang-song-vo.webp

**Công cụ tạo** · ImageGen.

**Đối chiếu vật lý** · Các đỉnh gần song song với bờ, sít lại và dốc lên khi nước nông dần, rồi đỉnh gần bờ tràn bọt về phía bãi.

**Prompt tạo ảnh**

```text
Create one finished 4:3 landscape thumbnail for a university oceanography lecture collection. Match this series art direction: refined scientific editorial illustration, clean sculptural forms and subtly shaded surfaces, crisp edges, very low texture, generous negative space, beautifully composed, full bleed. HMO palette: deep Ink #0F1E3A and Navy #0A2E5C for the vignetted background, Ocean #1B4E8F and luminous Sky #60C0F0 for primary forms, pale blue highlights, restrained Orange #F07800 only as a focal accent. Make the phenomenon legible at thumbnail size. All content comfortably within the frame. Absolutely no text, digits, labels, glyphs, arrows, icons, symbols, axes with ticks, logos, watermarks, maps, outlines of continents or real coastlines. Use invented geometric landforms only when required. The image depicts a qualitative physical teaching model. An oblique cutaway of ocean waves shoaling onto an idealized perfectly straight sandy beach. Show the sandy underwater slope rising from front left to back right. Three to four ordered crest lines run along the beach with crests nearly parallel to its shoreline. Farther out the waves are lower, rounder, and spaced farther apart; successive crests toward the beach become more closely spaced and steeper, with one distinct nearshore crest gently spilling cyan-white foam down its landward face toward the beach. Use muted burnt orange for the sand's fine boundary and navy through sky blue for water. Entirely open coast, no buildings; captivating but very clear physics.
```

## khuc-xa-song.webp

**Công cụ tạo** · ImageGen.

**Đối chiếu vật lý** · Đỉnh sóng bẻ dần về song song với đường đẳng sâu gần bờ. Năng lượng sóng tập trung ở mũi đất và phân tán trong vịnh.

**Prompt tạo ảnh**

```text
Create one finished 4:3 landscape thumbnail for a university oceanography lecture collection. Match this series art direction: refined scientific editorial illustration, clean sculptural forms and subtly shaded surfaces, crisp edges, very low texture, generous negative space, beautifully composed, full bleed. HMO palette: deep Ink #0F1E3A and Navy #0A2E5C for the vignetted background, Ocean #1B4E8F and luminous Sky #60C0F0 for primary forms, pale blue highlights, restrained Orange #F07800 only as a focal accent. Make the phenomenon legible at thumbnail size. All content comfortably within the frame. Absolutely no text, digits, labels, glyphs, arrows, icons, symbols, axes with ticks, logos, watermarks, maps, outlines of continents or real coastlines. Use invented geometric landforms only when required. The image depicts a qualitative physical teaching model. A directly overhead perspective of waves refracting at a wholly invented simple smooth coast. Water below, land above. On the left one smooth convex headland protrudes down into the water; on the right one open concave bay recesses upward into land. Pale blue subtly graduated shallow water hugs both features. Thin continuous glossy sky blue wave crest lines start slanted but mostly horizontal out at the bottom in deep water, and then smoothly turn toward parallel with the LOCAL coastline as they approach the shallows. The headland has higher contrast bright foam and more concentrated wave energy, while the bay has pale low-energy soft crests fanning in. Sparse warm sand at the coast only. The coastline is an abstract simple lab model and must not resemble any real geographic outline.
```

Ảnh bìa bài chu-ky-trieu-18-6-nam là ảnh khác, thêm riêng ở commit b14ee59, nên không ghi prompt ở đây. Ảnh của bài su-hinh-thanh-bao chưa đưa vào vì bài đang tạm dừng.

## hieu-ung-coriolis.webp

**Công cụ tạo** · ImageGen (Codex). Bản tiếng Anh dùng chung ảnh.

**Đối chiếu vật lý** · Trái Đất nhìn từ trên cực Bắc, quay ngược chiều kim đồng hồ. Vật ném từ cực đi thẳng trong hệ quán tính (vệt xanh đứt nét). Trong hệ quay cùng Trái Đất, đường đi xuất phát tiếp tuyến với vệt thẳng rồi cong về bên phải hướng chuyển động (vệt cam), đúng chiều lệch ở Bắc bán cầu. Đã kiểm tra: ảnh cong theo chiều kim đồng hồ.

**Prompt tạo ảnh**

```text
Create one finished 4:3 landscape thumbnail for a university oceanography lecture collection. Match this series art direction: refined scientific editorial illustration, clean sculptural forms and subtly shaded surfaces, crisp edges, very low texture, generous negative space, beautifully composed, full bleed. HMO palette: deep Ink #0F1E3A and Navy #0A2E5C for the vignetted background, Ocean #1B4E8F and luminous Sky #60C0F0 for primary forms, pale blue highlights, restrained Orange #F07800 only as a focal accent. Make the phenomenon legible at thumbnail size. All content comfortably within the frame. Absolutely no text, digits, labels, glyphs, arrows, icons, symbols, axes with ticks, logos, watermarks, maps, outlines of continents or real coastlines. Use invented geometric landforms only when required. The image depicts a qualitative physical teaching model. View from directly above the North Pole: one large rounded fully ocean-covered blue Earth seen as a softly shaded sphere, the pole exactly at its center marked by a tiny bright white point, with two or three very faint concentric latitude rings. The planet turns counterclockwise, suggested only by a soft faint motion sheen along its rim, never by arrows. From the pole, one faint pale-cyan straight dashed trace runs outward toward the upper right, the straight path seen from space. From the same pole point, one luminous orange trajectory starts tangent to that dashed trace and then bends smoothly CLOCKWISE, to the right of its starting direction, sweeping about sixty degrees and ending in a small glowing amber sphere just inside the lower right rim. The orange curve must bend to the right (clockwise), never to the left. Keep the background quiet and spacious.
```

## van-chuyen-ekman.webp

**Công cụ tạo** · ImageGen (Codex), thầy Phạm Tiến Đạt tạo ngày 14/12/2026 từ prompt dưới đây; ảnh gốc 1448 × 1086 thu về 800 × 600. Bản tiếng Anh dùng chung ảnh.

**Đối chiếu vật lý** · Bắc bán cầu. Vệt gió trên mặt chạy về phía góc sau của khối nước; mũi tên cam (dòng mặt) chạy dọc cạnh phải, lệch 45° sang phải gió. Các mũi tên xanh ngắn dần và xoay theo chiều kim đồng hồ khi xuống sâu (nhìn từ trên): sang phải, về phía người xem, rồi sang trái; mũi tên sâu nhất gần ngược chiều dòng mặt. Đã kiểm tra: xoắn ốc đúng chiều.

**Prompt tạo ảnh**

```text
Create one finished 4:3 landscape thumbnail for a university oceanography lecture collection. Match this series art direction: refined scientific editorial illustration, clean sculptural forms and subtly shaded surfaces, crisp edges, very low texture, generous negative space, beautifully composed, full bleed. HMO palette: deep Ink #0F1E3A and Navy #0A2E5C for the vignetted background, Ocean #1B4E8F and luminous Sky #60C0F0 for primary forms, pale blue highlights, restrained Orange #F07800 only as a focal accent. Make the phenomenon legible at thumbnail size. All content comfortably within the frame. Absolutely no text, digits, labels, glyphs, icons, symbols, axes with ticks, logos, watermarks, maps, outlines of continents or real coastlines. The image depicts a qualitative physical teaching model. An oblique three-quarter cutaway of a deep, translucent block of open ocean water, seen slightly from above, with a smooth glassy sea surface on top and the water column fading to deep navy below. A thin pale silver vertical axis runs down the centre of the block. At the surface, one long luminous orange current vector points 45 degrees to the RIGHT of a soft pale streak of wind sweeping across the surface. Below it, about ten slim glossy sky-blue vectors are stacked down the axis at equal depth steps, each one shorter than the one above and each turned a little further CLOCKWISE when seen from above, so that their tips trace a smooth tapering spiral staircase that winds clockwise as it descends. The deepest vector is very short and points almost opposite to the surface vector. A faint dashed orange curve joins the vector tips. The spiral must turn clockwise with depth (to the right), never counterclockwise. Keep the background quiet and spacious.
```

## hai-luu-mat.webp

**Công cụ tạo** · Codex (ImageGen), thầy Phạm Tiến Đạt tạo ngày 19/12/2026, lần thứ 2; ảnh gốc 1448 × 1086 PNG. Lần 1 (bồn đại dương lý tưởng) bị bỏ vì người xem khó nhận ra trường dòng chảy mặt.

**Ngoại lệ phong cách** · Bài này nới quy tắc chung "không bản đồ, không đường bờ thật": ảnh là quả địa cầu có lục địa thật (không biên giới, không chữ) để người xem nhận ra ngay trường dòng chảy mặt. Tâm ảnh đặt ở Bắc Đại Tây Dương để Biển Đông không xuất hiện.

**Đối chiếu vật lý** · Gulf Stream (cam) bám bờ đông Bắc Mỹ từ Florida rồi tách bờ đi về đông bắc, có xoáy ở rìa: đúng vị trí. Vòng Bắc Đại Tây Dương: dòng biên tây hẹp và sáng ở bờ tây, dòng trả về rộng dọc bờ tây bắc châu Phi, dải dòng ở khoảng 15° B chạy sang vùng Caribe: khớp vòng quay theo chiều kim đồng hồ. Vòng Nam Đại Tây Dương: dòng Brazil (cam) dọc bờ Nam Mỹ, dòng Benguela sáng dọc bờ tây nam châu Phi: khớp vòng ngược chiều kim đồng hồ. Ảnh tĩnh không có mũi tên nên chiều chảy suy ra từ vị trí các dòng. Sai nhỏ: dải cam của dòng Brazil kéo xuống khoảng 50° N, quá điểm hội tụ Brazil–Malvinas (khoảng 38° N); ở cỡ ảnh bìa không đáng kể. Đường bờ là minh họa, không chính xác như bản đồ.

**Prompt tạo ảnh**

```text
Create one finished 4:3 landscape thumbnail for a university oceanography lecture collection. Match this series art direction: refined scientific editorial illustration, clean sculptural forms and subtly shaded surfaces, crisp edges, very low texture, generous negative space, beautifully composed, full bleed. HMO palette: deep Ink #0F1E3A and Navy #0A2E5C for the vignetted space background, Ocean #1B4E8F and luminous Sky #60C0F0 for the ocean and its currents, pale blue highlights, restrained Orange #F07800 only for warm currents. Make the phenomenon legible at thumbnail size. All content comfortably within the frame. Absolutely no text, digits, labels, glyphs, arrowheads, icons, symbols, grid lines, country borders, logos or watermarks. The image depicts a qualitative physical teaching model of the ocean's surface current field. View of planet Earth from space, the globe large and slightly right of centre, centred on the North Atlantic Ocean (about 30° N, 45° W), so that North America, South America, Europe and Africa are visible around the edges as softly shaded, muted sand-coloured continents with accurate natural coastlines but no borders or cities. The whole ocean surface is covered by thousands of fine, luminous flow lines, like a long-exposure photograph of drifting particles, tracing the real surface current field. The North Atlantic subtropical gyre turns CLOCKWISE: a narrow, dense, bright warm-orange Gulf Stream hugs the east coast of North America and flows NORTHEAST, shedding a few curling eddies where it leaves the coast; a broad, faint, cool-blue return flow moves SOUTH along the coast of north-west Africa; the flow along about 15° N runs WEST towards the Caribbean. Below the equator, the South Atlantic gyre turns ANTICLOCKWISE, with a warm current running SOUTH along the coast of South America. Flow lines are densest and brightest in the narrow western boundary currents and thin and sparse in the quiet gyre centres. Repeat once: the North Atlantic gyre is CLOCKWISE, with the fast narrow warm current on the WEST side going north, never on the east side. Soft thin atmosphere glow on the globe's rim, no clouds, no stars crowding the frame.
```

## hoan-luu-nhiet-muoi.webp

**Ảnh bìa** · Khung hình hoạt hình 2D, dùng Sharp thu từ 1448 × 1086 về 800 × 600, WebP chất lượng 86. Bản tiếng Anh dùng chung ảnh này.

**Đối chiếu vật lý** · Khi băng hình thành, muối bị đẩy vào nước bên dưới (cảnh 3). Nước lạnh có độ muối cao chìm xuống rồi lan sát đáy theo chiều dốc (cảnh 5). Màu xanh đậm và hai mũi tên giúp nhận ra đường đi của nước khi thu nhỏ.

**Prompt tạo ảnh**

```text
4:3 landscape, cover keyframe from an exceptional, visually striking hand-crafted animated film about ocean physics. Entirely stylized and nonphotographic. One continuous split-level scene, no borders. At 400px thumbnail size, instantly read the movement: four vertical deep indigo streams descend directly from thin sea ice into a single deep blue current racing down the seabed to the bottom right. The ocean and the currents are the hero.
Top 30%: luminous open polar DAYLIGHT sky, distant low snow-covered coastline, long low horizontal streaks of wind-blown sea mist sweeping RIGHT over the flat calm water. From the left edge to just past center: thin jagged sheets of fresh white sea ice with pale blue edges flush to surface. Small flat floes only, no iceberg.
Bottom 70%: side view through clear turquoise ocean grading into marine blue towards the right, layers of depth. The rocky seafloor is a continuous gentle ramp from 64% frame height at left to 98% at far right. Four slender, graceful, unmistakable darker sapphire-blue brine plumes, spaced across the left half, each originates touching the UNDERside of the new ice, goes STRAIGHT DOWN uninterrupted to the bed. Visualize the liquid's momentum using tapered curving coherent streaks of related blues inside each stream. On hitting the seabed each turns smoothly toward the RIGHT and merges into ONE darker blue low flowing ribbon IN CONTACT with the sandy rock bed all the way to the lower right corner. No upward motion, no swirls back, no bubbles, no drifting particles, no water breaking the surface, no crashing waves.
No words or typography, numbers, logos, people, buildings, animals, boats, maps. No black background, neon, glowing effects, cutaway blocks or glass. A sweeping 2D cel-animation film still. Rich painterly gouache backgrounds, fresh alpine cyan and periwinkle shadows, apricot and cream clouds striking diagonals in a cerulean sky, confident calligraphic shapes, expressive hand-painted accents on the submerged rock ledges, liquid silk-like moving current with beautiful tapering lines. Cinematic depth, uplifting atmosphere. Exactly two crisp overlay arrows: one slim white arrow pointing vertically DOWN beside a brine plume and one long orange arrow pointing diagonally DOWN-RIGHT inside and following the thin bottom current. No other arrows.
```

## dong-trieu.webp

**Công cụ tạo** · ImageGen. Phương án B dùng khung hình cảnh 1 ở giây 9,5 (tắt nhãn) làm mẫu bố cục. Ảnh gốc 1.448 × 1.086 px được thu về 800 × 600 px và nén WebP ở mức chất lượng 86. Bản tiếng Anh dùng chung ảnh.

**Đối chiếu vật lý** · Mực nước hiện tại thấp hơn vệt ướt có hà bám trên cọc. Mép trên của vệt ướt ngang với dải rong và vỏ sò trên bãi. Phao nghiêng sang trái, xích kéo từ neo bên phải lên phao. Vệt nước sau phao, cỏ biển và cát mịn cho thấy dòng triều đang chảy ra biển bên trái. Mũi tên trắng hai đầu chỉ sự thay đổi mực nước theo phương thẳng đứng. Mũi tên cam hai đầu chỉ hai chiều của dòng triều theo phương ngang.

**Prompt tạo ảnh**

```text
Use the attached teaching frame solely as the arrangement guide: from left to right, open ocean, moored buoy, tide post, gently sloping sandy beach. Replace the entire graphic with a full-bleed naturalistic over-under photograph. NO border, no legend, flag, blue arrows, scale, ruler or numbers. Override the reference's buoy and post positions with these exact instructions.

Realistic 4:3 landscape picture for a university oceanography lecture on tidal currents. It looks like a photograph of a real tropical beach, taken half above and half below the water line. Natural daylight, natural colours of sea, sand and sky, true proportions, no glow, no glass blocks, no floating objects, no dark empty background.
Side view: open sea on the left, a wide sandy beach rising very gently to the right, a few coconut palms on the dry sand at far right.
The tide is falling. The water has dropped well below the high-tide mark, leaving a broad band of dark wet sand between the water's edge and a line of seaweed and shells higher up the beach. In the shallow water stands a wooden tide post. Above the present water surface it is wet and covered with barnacles up to the same height as the high-tide line, so it is easy to see how far the water has fallen.
The falling tide drives a current out to sea, toward the left. A red and white buoy floats near the centre on an anchor chain. The anchor lies on the seabed to the right of the buoy, the chain slants up to the left, the buoy leans left and its small wake trails to the left. Under water, all the seagrass on the sandy bottom bends to the left and fine sand drifts left.
Only two graphic marks: a slim white vertical double-headed arrow beside the tide post, for the water level rising and falling, and a longer orange horizontal double-headed arrow under water, for the current flowing in and out.
No text, numbers, letters, logos, people or boats.

Camera: low angle, sharply focused near-to-far over-under marine documentary photography in clean bright warm afternoon sunlight. Soft high cloud wisps. Brilliant deep ocean-blue water gradually becoming transparent toward the sandy shore. A big spherical red buoy with an unlettered clean white contrasting stripe, the top loop tilted toward the LEFT. Its centre sits 38 percent of the frame width from the left. Let a broad expanse of wet beach start just beyond the stout weathered wooden post at 57 percent of the frame width. Make the difference between the dark wet sand and pale dry sand particularly striking. A few distinct clumps of grass flowing to the left, separated by swathes of ripple-marked sand.  Exactly one white vertical arrow with a tip at BOTH ends spanning the distance from the present waterline up to the old high-water mark beside the wooden post, and one long orange horizontal arrow with a tip at BOTH ends in the clear blue underwater space left of the chain. No further markings.

Physical checks: level flat sea surface across mid-frame with just minute ripples. Maintain a horizontal match between top of the wet barnacle-covered band on the post and the ribbon of stranded seaweed and shells on the upper edge of the wide moist sand flat. A dry pale wooden top over a distinct dark wet lower section studded with white barnacles, patches of wet sand catching the sky. Buoy halfway submerged; metallic chain starts at a metal eye on its SUBMERGED base, completely underwater, goes taut diagonally DOWN RIGHT to a real fluked mooring anchor resting embedded in the sand, with a visible ring joining the last link and its shank. Small frothy stream only on LEFT of buoy. Top of buoy leaning noticeably LEFT. Each ribbon of seagrass is firmly rooted on the right, long supple tips pushed far to the LEFT by the ebbing water. Fine streak of sand extends LEFT, just above the ocean floor.
```

**Prompt chỉnh mép nước sau cọc đo triều**

```text
Make a local photorealistic correction to this 4:3 split-level image. KEEP the excellent, exact alignment of the water stain boundary at the top of the barnacle band with the dark wrack line on the beach, and of both tips of the double headed white arrow at the post. Keep the same image, angle, light, orange double-ended arrow, exact positions and directions of buoy, seagrass, foam trailing to the LEFT, left streaming sand, sloping chain and anchor. No extra marks.

Fix the transition from the sea into the shore in the upper photograph behind the post. The open sea currently goes abruptly straight into the left edge of the post as though the post divides two different scenes. It needs a CONTINUOUS realistic gently curving sandy BEACH behind the post. Extend the receding sandy beach past and BEHIND the vertical timber post towards the LEFT into the distance. Its distant tip meets the ocean horizon BEHIND the buoy. The natural shoreline must be visible as a gentle sweeping diagonal curve STARTING BETWEEN the buoy and the post in the distance, and continuing down and right, behind the post across the glistening wet brown sand to exit the right edge above the present waterline. Leave the foreground post clearly standing in WATER. Retain the wide stretch of dark damp sand, the clean level water surface, small shell-strewn line of seaweed level with the top of the wet barnacle band, and palms over on the right. The white double-headed arrow and the longer orange double-headed arrow must stay. Single photograph, full bleed, no other graphics or lettering. Do not zoom out.
```

## phan-tang-nuoc-bien.webp

**Công cụ tạo** · ImageGen.

**Đối chiếu vật lý** · Đường cam lệch sang trái ở lớp chuyển nhanh từ nước ấm sang nước lạnh, rồi gần như thẳng đứng trong lớp sâu.

**Prompt**

```text
Realistic 4:3 landscape picture for a university oceanography lesson on temperature, salinity and density with depth. It looks like a photograph taken half above and half below the water line, natural daylight, true colours, no glow, no neon, no glass blocks, no black background.
Top 28%: calm tropical sea with a small blue and white research ship left of centre. From the A-frame at its stern a thin steel cable goes straight down into the water.
Below the water line: a deep water column seen from the side. The top band is thin, warm and well lit, gently stirred by small eddies. Directly under it is a narrow zone where the colour changes quickly from warm turquoise to cold blue: this rapid change is the main subject. Below that, uniform deep blue, very still water down to the bottom of the frame.
On the cable, just below the rapid-change zone, hangs one water sampler: a metal frame with a ring of grey bottles, in sharp focus.
On the right half, exactly one smooth orange line is drawn over the water: it runs straight down through the thin top band, bends sharply to the left inside the rapid-change zone, then falls almost vertically through the deep water. No other lines, no arrows.
No text, numbers, letters, logos, flags, people, fish or maps.
```

## ban-do-mat-bien.webp

**Công cụ tạo** · ImageGen.

**Đối chiếu vật lý** · Từ trái sang phải, ba phần minh họa nhiệt độ, độ muối và mật độ mặt biển. Nhiệt độ cao nhất ở xích đạo và giảm về hai cực. Hai dải độ muối cao nằm hai bên xích đạo. Mật độ thấp nhất ở xích đạo và tăng dần về hai cực, thể hiện bằng màu vàng kem chuyển dần sang tím đậm.

**Prompt gốc**

```text
Realistic 4:3 landscape picture for a university oceanography lesson on maps of sea surface temperature and salinity. It looks like a photograph of the Earth from high orbit, natural daylight, true textures of water and cloud, no glow, no neon, no glass blocks.
The curved Earth fills almost the whole frame, with only a thin blue line of atmosphere and a narrow strip of dark sky at the very top. The view is over open ocean, and the equator runs horizontally across the middle. A few thin white clouds.
One soft white curved boundary runs from top to bottom through the centre and divides the ocean into two halves. Left half, sea surface temperature: warm orange along the equator, changing smoothly through yellow and light blue to deep blue towards the top and the bottom. Right half, sea surface salinity: pale green along the equator, darkest green in two broad bands, one above and one below the equator, then pale again towards the top and the bottom. The colours lie on the water like real satellite measurements and the sea texture stays visible.
In the upper right corner, one small realistic ocean-observing satellite with a single solar panel, in sharp focus.
No coastlines or islands, no borders, no grid lines, no text, numbers, letters, logos, flags or people.
```

**Prompt chỉnh ảnh để bổ sung mật độ**

```text
Edit this image, same realistic look of the Earth from high orbit, same thin atmosphere line at the top, same clouds and sea texture, same small satellite in the upper right corner. Divide the ocean into THREE vertical parts of equal width with two soft white curved boundaries running from top to bottom. The equator runs horizontally across the middle of all three parts.
Left part, sea surface temperature, as now: warm orange along the equator, through yellow and light blue, to deep blue towards the top and the bottom.
Middle part, sea surface salinity, as now: pale green along the equator, darkest green in two broad bands, one above and one below the equator, then pale again towards the top and the bottom.
Right part, sea surface density: pale cream yellow along the equator, changing smoothly through pink and violet to very dark purple towards the top and the bottom. It only gets darker away from the equator, with no bands.
No coastlines or islands, no borders, no grid lines, no text, numbers, letters, logos, flags or people.
```

## tinh-chat-nuoc-bien.webp

**Công cụ tạo** · ImageGen.

**Đối chiếu vật lý** · Phần lớn khối băng nằm dưới nước. Sáu phân tử nước tạo thành vòng lục giác rỗng ở giữa. Mỗi phân tử có một nguyên tử hydro hướng ra ngoài và một nguyên tử hydro nằm trên cạnh vòng. Nét đứt nối nguyên tử hydro trên cạnh với nguyên tử oxy của phân tử kế tiếp theo chiều kim đồng hồ.

**Prompt gốc**

```text
Realistic 4:3 landscape picture for a university oceanography lesson on the properties of seawater. It looks like a photograph of a polar sea taken half above and half below the water line, natural overcast daylight, true colours, no glow, no neon, no glass blocks, no black background.
The level water line crosses the frame at 30% from the top. One iceberg stands left of centre: a small white peak above the water and a much larger pale blue body below it, about nine tenths of the whole, fading into deep blue water.
On the right, under water, one circular close-up with a thin white rim, joined by a thin white line to the submerged ice. Inside it, six water molecules form one open six-sided ring with an empty space in the middle. Each molecule has one matte red oxygen sphere and two smaller white hydrogen spheres.
Clear cold water, a few small air bubbles. Calm sea and pale grey sky above.
No coastlines, no text, numbers, letters, logos, flags, people or animals.
Count carefully: exactly 6 red spheres and exactly 12 distinct visible white spheres. Show six discrete V-shaped H2O triplets at 12, 2, 4, 6, 8, 10 o'clock with two white spheres touching each red. No shared atoms. Only dotted hydrogen bonds between triplets. The white pointer ends well inside the blue iceberg. Keep the visible tip small, just a tenth of the total ice volume.
```

**Prompt chỉnh hướng hydro và liên kết hydro**

```text
Edit this image. Keep the sea, the iceberg, the circle, its white pointer line and the six red oxygen spheres exactly as they are. Change only the white hydrogen spheres and the dotted lines. Each oxygen still touches exactly two hydrogen spheres. One of them points ALONG THE RING towards the next oxygen, going clockwise. The other points outwards, away from the centre of the ring. Each of the six dotted lines starts at a hydrogen sphere of one molecule and ends on the red oxygen of the next molecule clockwise. No dotted line starts from an oxygen. The middle of the ring stays empty.
Precision diagram. Move ONE white ball of each pair directly onto the dashed hexagon edge, touching the preceding red sphere. The white ball on the edge is the start of the dashes. Follow these six positions for the edge hydrogens relative to their own red ball:
top red: lower right; upper-right red: directly below; lower-right red: lower left; bottom red: upper left; lower-left red: directly above; upper-left red: upper right. The remaining six external white balls point radially away from the hexagon. Exactly 12 whites total. No writing.
```

## anh-sang-trong-bien.webp

**Công cụ tạo** · ImageGen.

**Đối chiếu vật lý** · Nước biển hấp thụ ánh sáng đỏ nhanh hơn ánh sáng lam. Cùng một loài cá có màu đỏ tươi gần mặt nước nhưng trông gần như đen ở sâu, nơi còn rất ít ánh sáng đỏ để vảy cá phản xạ.

**Prompt tạo ảnh**

```text
Realistic 4:3 landscape picture for the cover of a university oceanography lesson about light in the sea. It looks like an underwater photograph taken with natural daylight only: true colours, no neon, no glow, no glass blocks, no camera flash, no torch.
The camera is fully under water. There is no sky and no horizon. The top 12% of the frame is the bright rippled underside of the sea surface. Soft sun rays slant down from it and fade out before the middle of the frame.
The water is very clear and empty. Its colour changes smoothly from pale turquoise at the top, through strong blue in the middle, to dark navy blue along the bottom edge. No visible bands, no seabed.
Exactly two fish, both the same species of red soldierfish, the same size, seen from the side and facing right. Each fish is about one third of the frame width and in sharp focus.
Fish 1, upper left, just below the surface: vivid natural red, clearly lit by the sun.
Fish 2, lower right, much deeper: the same fish, but it looks almost black with a slight blue-grey tint, and no red is visible on it. The water around it is still medium blue, so its dark outline stands out clearly.
The contrast between the red fish and the nearly black fish is the main subject. Keep the rest of the water calm and uncluttered.
No other animals, no divers, no boats, no coral, no coastlines, no arrows, no text, numbers, letters, logos or flags. It must be easy to read at 400 px wide.
```

**Hiệu chỉnh bố cục** · Thu nhỏ hai con cá và làm sáng nền nước phía sau con cá ở sâu. Sau đó tăng nhẹ kích thước cả hai để mỗi con chiếm khoảng một phần ba chiều rộng ảnh.

## nuoc-dang-do-bao.webp

**Công cụ tạo** · ImageGen, theo yêu cầu và góp ý của chủ bài ngày 24/12/2026. Ảnh gốc 1448 × 1086 px, thu về 800 × 600 px. Bản tiếng Anh dùng chung ảnh.

**Đối chiếu vật lý** · Mặt cắt từ biển bên trái vào bờ bên phải. Gió thổi về bờ, mặt nước cao dần về phía đê và nước tràn qua đê thấp. Đường ngang mờ đánh dấu mực nước tham chiếu. Độ dốc phóng đại để dễ thấy. Mặt cắt không thể hiện chiều xoáy của bão.

**Prompt chỉnh ảnh cuối** · Dùng trên bản mặt cắt có biển bên trái, đê và nhà bên phải.

```text
Edit the previous 4:3 side-section storm-surge cover illustration. Keep the clear scientific side elevation composition with open sea on the left, the gently sloping seafloor, the low stone dike at right, a few small white coastal houses and windswept trees, dark storm clouds and rain offshore. The user's main feedback is that the water looks like a tsunami. Make it read as a SUSTAINED WIND-DRIVEN RISE IN SEA LEVEL instead.

1. REMOVE ALL the wavy bands/layers/stripes and all decorative curves INSIDE the tan soil, both under the seabed and under the village. Make that entire cutaway one continuous plain matte sandy tan mass with very subtle shading only. No internal contours, absolutely no geological strata or wavy lines in the land. Keep the natural gently sloping upper boundary of the seabed. The ground landward of the dike should be flat, still, smooth and simple, no streaks or ripples.
2. Make the raised sea a broad shallow setup across almost the entire width of the ocean. The sea is nearly flat at the left, with the same faint horizontal still-water reference line under the lifted water. The waterline inclines gently for a long distance to a WIDE, LOW, almost flat elevated water surface at the dike. A small soft rounded wavelet on the very top is fine. Do not show a single traveling wave, tall peak, curling lip, steep face, breaking wave or bore. Reduce the height of the stone embankment to suit this profile. Most important: RAISE THE LEVEL OF THE STILL FLOODWATER BEHIND THE DIKE so the water over the dike connects almost horizontally to the shallow flooded area by the houses. The level on the landward side must be only a tiny bit lower than the raised sea level. Eliminate the dramatic curved waterfall descending from the dike in the original. Make a barely perceptible shallow sheet of water passing across its top, ending in a quiet smooth shallow pool near the trees. Keep the raised sea clearly higher than the offshore reference. No wave lines on the inland side.
3. Remove the sweeping luminous diagonal light beams above the water. The air between clouds and water should be a soft, quiet, muted storm-blue gradient with gentle rain at left. Substantially reduce all bright streaks and light rays in the ocean too. Smooth deep blue water body. Replace neon white glow with a thin delicate pale blue edge on the water and only the faintest short warm amber accent on the high water against the dike. No sunburst, no god rays, no lens flares. Show wind by the wind-bent trees and clouds. Keep the low-key navy HMO palette, sculpted forms, clean educational illustration and uncluttered crisp shapes. All houses entirely inside frame. Full bleed landscape 4:3. No text, labels, symbols, arrows, people, boats or logos.
```
