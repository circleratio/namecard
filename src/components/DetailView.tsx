import { useEffect, useState } from "react";
import { readImage } from "../lib/tauriApi";
import type { NamecardEntry } from "../types/namecard";

interface DetailViewProps {
  entry: NamecardEntry;
  onBack: () => void;
}

type ImageState =
  | { status: "loading" }
  | { status: "loaded"; dataUrl: string }
  | { status: "error" };

const FIELD_LABELS: { key: keyof NamecardEntry; label: string }[] = [
  { key: "name", label: "氏名" },
  { key: "company", label: "会社名" },
  { key: "department", label: "部署" },
  { key: "position", label: "役職" },
  { key: "email", label: "メールアドレス" },
  { key: "phone", label: "電話番号" },
  { key: "registeredDate", label: "登録日" },
];

export function DetailView({ entry, onBack }: DetailViewProps) {
  const [image, setImage] = useState<ImageState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    setImage({ status: "loading" });

    readImage(entry.imagePath)
      .then((dataUrl) => {
        if (!cancelled) {
          setImage({ status: "loaded", dataUrl });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setImage({ status: "error" });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [entry.imagePath]);

  return (
    <div className="detail-view">
      <button type="button" onClick={onBack}>
        ← 一覧に戻る
      </button>

      <div className="detail-image">
        {image.status === "loading" && <p>画像を読み込み中...</p>}
        {image.status === "error" && (
          <div className="image-placeholder">画像なし</div>
        )}
        {image.status === "loaded" && (
          <img src={image.dataUrl} alt={`${entry.name}の名刺`} />
        )}
      </div>

      <table className="detail-table">
        <tbody>
          {FIELD_LABELS.map(({ key, label }) => (
            <tr key={key}>
              <th>{label}</th>
              <td>{entry[key]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
