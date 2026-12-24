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
