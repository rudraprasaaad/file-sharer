import { siteConfig } from "@/config/site";

export function ContactLink() {
  return (
    <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>
  );
}
