import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { Check, ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { prepareSharePhoto, shopSharePhotos } from "@/lib/home-sharing";
import { siteMediaQueryKey } from "@/lib/site-media";
import { logAdminActivity } from "@/lib/admin-activity";

export function HomeShareGallery({ media }: { media: Record<string, string> }) {
  const [busy, setBusy] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();
  const router = useRouter();
  const photos = shopSharePhotos(media);

  async function refresh() {
    await Promise.all([
      qc.invalidateQueries({ queryKey: siteMediaQueryKey }),
      qc.invalidateQueries({ queryKey: ["home-sharing"] }),
    ]);
    await router.invalidate();
  }

  async function selectPhoto(id: string, url: string) {
    setBusy(id);
    let uploadedPath: string | null = null;
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error("The shop photo could not be opened.");
      let publicUrl = "https://www.gearheadrc.store/og-preview.png";
      if (id !== "official-preview") {
        const file = await prepareSharePhoto(await response.blob());
        const path = `products/home-share-${crypto.randomUUID()}.jpg`;
        const bucket = supabase.storage.from("gearhead-product-images");
        const upload = await bucket.upload(path, file, { contentType: file.type });
        if (upload.error) throw upload.error;
        uploadedPath = path;
        publicUrl = bucket.getPublicUrl(path).data.publicUrl;
      }
      const { error } = await supabase.from("site_media").upsert([
        { slot: "og_image", url: publicUrl, updated_at: new Date().toISOString() },
        { slot: "og_image_source", url, updated_at: new Date().toISOString() },
      ]);
      if (error) throw error;
      uploadedPath = null;
      await refresh();
      toast.success("Homepage sharing photo saved");
    } catch (error) {
      if (uploadedPath)
        await supabase.storage.from("gearhead-product-images").remove([uploadedPath]);
      toast.error(error instanceof Error ? error.message : "Could not save the sharing photo.");
    } finally {
      setBusy(null);
    }
  }

  async function uploadPhoto(file: File) {
    if (!file.type.startsWith("image/")) return toast.error("Choose a shop photo.");
    if (file.size > 8 * 1024 * 1024) return toast.error("Choose a photo smaller than 8 MB.");
    setBusy("upload");
    const id = `gallery_photo_${crypto.randomUUID()}`;
    const path = `products/${id}`;
    const bucket = supabase.storage.from("gearhead-product-images");
    try {
      const upload = await bucket.upload(path, file, { contentType: file.type });
      if (upload.error) throw upload.error;
      const { error } = await supabase
        .from("site_media")
        .upsert({ slot: id, url: bucket.getPublicUrl(path).data.publicUrl });
      if (error) {
        await bucket.remove([path]);
        throw error;
      }
      void logAdminActivity({
        action: "photo_upload",
        entity: "site_media",
        entityId: id,
        summary: "Uploaded a sharing gallery photo",
      });
      await refresh();
      toast.success("Shop photo added to gallery");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not upload the shop photo.");
    } finally {
      setBusy(null);
    }
  }

  async function removePhoto(id: string) {
    setBusy(id);
    try {
      // Selected previews are independent prepared files, so deleting an original never breaks sharing.
      const { error } = await supabase.from("site_media").delete().eq("slot", id);
      if (error) throw error;
      const removal = await supabase.storage
        .from("gearhead-product-images")
        .remove([`products/${id}`]);
      await refresh();
      if (removal.error)
        toast.warning("Removed from gallery; the stored original could not be deleted.");
      else toast.success("Photo removed from gallery");
    } catch {
      toast.error("Could not remove the photo.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mt-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h4 className="text-sm font-bold">Real shop photo gallery</h4>
        <Button size="sm" disabled={busy !== null} onClick={() => input.current?.click()}>
          <ImagePlus size={16} />
          {busy === "upload" ? "Uploading…" : "Add shop photo"}
        </Button>
        <input
          ref={input}
          type="file"
          accept="image/*"
          aria-label="Add shop photo"
          className="sr-only"
          disabled={busy !== null}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void uploadPhoto(file);
          }}
        />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {photos.map((photo) => {
          const selected = media["og_image_source"] === photo.url;
          return (
            <div
              key={photo.id}
              className="min-w-0 overflow-hidden rounded-md border border-border bg-muted/30"
            >
              <img
                src={photo.url}
                alt={photo.label}
                className="aspect-[1200/630] w-full object-contain"
                loading="lazy"
              />
              <div className="flex flex-col gap-2 p-2">
                <span className="text-xs font-semibold">{photo.label}</span>
                <Button
                  size="sm"
                  variant={selected ? "default" : "outline"}
                  disabled={busy !== null || selected}
                  onClick={() => void selectPhoto(photo.id, photo.url)}
                >
                  {selected && <Check size={14} />}
                  {selected ? "Selected" : busy === photo.id ? "Saving…" : "Use for sharing"}
                </Button>
                {photo.id.startsWith("gallery_photo_") && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="self-end"
                    aria-label="Remove uploaded shop photo"
                    title="Remove uploaded shop photo"
                    disabled={busy !== null}
                    onClick={() => void removePhoto(photo.id)}
                  >
                    <Trash2 size={15} />
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
