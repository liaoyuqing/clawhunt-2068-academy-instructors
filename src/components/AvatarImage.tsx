/** 讲师头像：有数据 URL 时显示图片，否则显示姓名首字占位。 */
import type { CSSProperties } from "react";

export interface AvatarImageProps {
  src: string;
  name: string;
  size?: number;
}

export function AvatarImage({ src, name, size = 40 }: AvatarImageProps) {
  const style: CSSProperties = {
    width: size,
    height: size,
    borderRadius: "50%",
    objectFit: "cover",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    background: "#e6ebf5",
    color: "#45506b",
    fontWeight: 600,
    fontSize: Math.round(size * 0.42),
    lineHeight: 1
  };
  if (src) {
    return (
      <img
        data-testid="instructor-avatar-img"
        src={src}
        alt={name}
        style={{ ...style, objectFit: "cover" }}
      />
    );
  }
  return (
    <span data-testid="instructor-avatar-placeholder" style={style} aria-label={name + " 头像"}>
      {name.slice(0, 1)}
    </span>
  );
}
