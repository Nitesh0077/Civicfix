import { Camera, MapPin, Bell } from "lucide-react";

export function StatsBand() {
  return (
    <section aria-label="Report with confidence" className="border-y border-line bg-surface">
      <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8 px-6 lg:px-8 py-8">
        {[
          {icon:Camera,title:"Show what needs attention",description:"Add photos to your report."},
          {icon:MapPin,title:"Put it on the map",description:"Pinpoint the issue for city teams."},
          {icon:Bell,title:"Stay in the loop",description:"Follow updates in one place."},
        ].map(({icon:Icon,title,description})=><div key={title} className="flex gap-4 items-center"><Icon className="size-6 text-primary shrink-0" /><div><h2 className="title-3">{title}</h2><p className="caption-2 text-text-muted mt-1">{description}</p></div></div>)}
      </div>
    </section>
  );
}
export default StatsBand;
