// 点标文字避让：把每个图标和地名文字都视为容器坐标中的矩形，
// 为文字挑一个不与其它图标／文字／控件相撞、也不出界的摆放方向。
// 点的经纬度始终不动（历史点位有意义），只改变文字相对图标的方向与距离。

// 方向按视觉优先级排列：沿用原来的「文字在右」，其次向左、向下、向上，
// 四个斜向只在前四个都放不下时才用。
export const labelDirections = [
  { id: "right", sx: 1, sy: 0 },
  { id: "left", sx: -1, sy: 0 },
  { id: "bottom", sx: 0, sy: 1 },
  { id: "top", sx: 0, sy: -1 },
  { id: "right-bottom", sx: 1, sy: 1 },
  { id: "left-bottom", sx: -1, sy: 1 },
  { id: "right-top", sx: 1, sy: -1 },
  { id: "left-top", sx: -1, sy: -1 },
];

export const labelPadding = 2;
const edgePadding = 4;
const normalGap = 10;
const activeGap = 20;

// 所有矩形都用「中心点 + 宽高」表示，与 app.js / water.js 的 occupied 一致。
export function overlapArea(a, b, padding = labelPadding) {
  const dx = (a.width + b.width) / 2 + padding - Math.abs(a.x - b.x);
  const dy = (a.height + b.height) / 2 + padding - Math.abs(a.y - b.y);
  return dx > 0 && dy > 0 ? dx * dy : 0;
}

function outsideAmount(box, bounds) {
  const left = box.x - box.width / 2;
  const right = box.x + box.width / 2;
  const top = box.y - box.height / 2;
  const bottom = box.y + box.height / 2;
  return (
    Math.max(0, edgePadding - left) +
    Math.max(0, right - (bounds.width - edgePadding)) +
    Math.max(0, edgePadding - top) +
    Math.max(0, bottom - (bounds.height - edgePadding))
  );
}

/**
 * 纯函数：为一个标签挑选摆放位置。
 * 先按「不挪动 → 上下微调」的顺序找完全空闲的位置；实在没有空位时，
 * 返回碰撞面积与越界量之和最小的候选，至少把遮挡降到最低。
 */
export function chooseLabelPlacement({
  cx,
  cy,
  width,
  height,
  gap = normalGap,
  verticalGap = gap + 4,
  obstacles = [],
  bounds,
  directions = labelDirections,
  shiftStep = 18,
  shifts = [0, -1, 1, -2, 2],
}) {
  let best = null;
  for (const shift of shifts) {
    for (const direction of directions) {
      const dx = direction.sx * (gap + width / 2);
      const dy = direction.sy * (verticalGap + height / 2) + shift * shiftStep;
      const box = { x: cx + dx, y: cy + dy, width, height };
      let collision = 0;
      for (const other of obstacles) collision += overlapArea(box, other);
      const outside = bounds ? outsideAmount(box, bounds) : 0;
      const penalty = collision + outside * 30 + Math.abs(shift * shiftStep) * 0.5;
      const candidate = {
        direction: direction.id,
        dx,
        dy,
        box,
        penalty,
        free: collision === 0 && outside === 0,
      };
      if (candidate.free) return candidate;
      if (!best || candidate.penalty < best.penalty) best = candidate;
    }
  }
  return best;
}

/**
 * 测量已渲染的点标，逐个摆放地名文字。
 * 返回全部图标矩形与最终文字矩形，供国名／水系标注避让使用。
 */
export function layoutPinLabels(map, markers, obstacles = [], markerSize = 24) {
  const size = map.getSize();
  const bounds = { width: size.x, height: size.y };
  const icons = [];
  const labeled = [];

  for (const { marker, dx, dy } of markers) {
    const element = marker.getElement?.();
    if (!element) continue; // 图层已关闭，标记不在地图上
    const point = map.latLngToContainerPoint(marker.getLatLng());
    const cx = point.x + dx;
    const cy = point.y + dy;
    const iconBox = { x: cx, y: cy, width: markerSize, height: markerSize };
    icons.push(iconBox);

    const label = element.querySelector(".pin-label");
    if (!label) continue;
    const rect = label.getBoundingClientRect();
    if (!rect.width) continue;
    const active = element.classList.contains("active");
    const gap = active ? activeGap : normalGap;
    labeled.push({
      cx,
      cy,
      iconBox,
      label,
      width: rect.width,
      height: rect.height,
      gap,
      verticalGap: gap + 4,
      priority: active ? 1 : 0,
    });
  }

  // 选中的地名先挑位置，长文字次之，最后按从上到下、从左到右保持稳定。
  labeled.sort(
    (a, b) =>
      b.priority - a.priority ||
      b.width - a.width ||
      a.cy - b.cy ||
      a.cx - b.cx,
  );

  const placed = [...obstacles, ...icons];
  const labelBoxes = [];
  for (const item of labeled) {
    const result = chooseLabelPlacement({
      ...item,
      obstacles: placed.filter((box) => box !== item.iconBox),
      bounds,
      shiftStep: Math.round(markerSize * 0.75),
    });
    if (!result) continue;
    const { label } = item;
    label.style.left = "50%";
    label.style.right = "auto";
    label.style.top = "50%";
    label.style.transform = `translate(calc(-50% + ${result.dx.toFixed(1)}px), calc(-50% + ${result.dy.toFixed(1)}px))`;
    label.dataset.labelSide = result.direction;
    placed.push(result.box);
    labelBoxes.push(result.box);
  }

  return [...icons, ...labelBoxes];
}
