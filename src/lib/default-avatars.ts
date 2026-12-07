import girlAvatar from "@/assets/avatar-girl.png.asset.json";
import boyAvatar from "@/assets/avatar-boy.png.asset.json";

export type DefaultAvatarId = "girl" | "boy";

export interface DefaultAvatarOption {
  id: DefaultAvatarId;
  label: string;
  src: string;
}

/** Ready-made profile pictures a user can pick instead of uploading their own photo. */
export const DEFAULT_AVATARS: DefaultAvatarOption[] = [
  { id: "girl", label: "تصویر دختر", src: girlAvatar.url },
  { id: "boy", label: "تصویر پسر", src: boyAvatar.url },
];

export function findDefaultAvatar(value: string | undefined | null): DefaultAvatarOption | undefined {
  if (!value) return undefined;
  return DEFAULT_AVATARS.find((avatar) => avatar.src === value || avatar.id === value);
}
