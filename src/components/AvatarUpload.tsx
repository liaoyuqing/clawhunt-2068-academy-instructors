/** 头像上传：选择本地图片后裁剪为 1:1（居中裁切），展示预览并可移除。 */
import { useRef, useState } from "react";
import { Button, MessagePlugin } from "tdesign-react";
import { cropFileToSquare } from "../domain/avatar";
import { AvatarImage } from "./AvatarImage";

export interface AvatarUploadProps {
  value: string;
  name: string;
  onChange: (dataUrl: string) => void;
}

export function AvatarUpload({ value, name, onChange }: AvatarUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);

  async function handleFile(file: File) {
    setLoading(true);
    try {
      const dataUrl = await cropFileToSquare(file, 256);
      onChange(dataUrl);
      await MessagePlugin.success("头像已按 1:1 裁剪");
    } catch (error) {
      await MessagePlugin.error(error instanceof Error ? error.message : "头像裁剪失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="avatar-upload" data-testid="avatar-upload">
      <AvatarImage src={value} name={value ? name : "讲师"} size={72} />
      <div className="avatar-upload__actions">
        <Button
          data-testid="btn-avatar-upload"
          theme="primary"
          variant="outline"
          size="small"
          loading={loading}
          onClick={() => inputRef.current?.click()}
        >
          上传头像
        </Button>
        {value ? (
          <Button
            data-testid="btn-avatar-remove"
            theme="default"
            variant="text"
            size="small"
            onClick={() => onChange("")}
          >
            移除
          </Button>
        ) : null}
      </div>
      <input
        ref={inputRef}
        data-testid="avatar-file-input"
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void handleFile(file);
          event.target.value = "";
        }}
      />
      <p className="avatar-upload__hint">上传后自动裁剪为 1:1，建议使用正方形图片。</p>
    </div>
  );
}
