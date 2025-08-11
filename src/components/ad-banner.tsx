'use client';

import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";

export function AdBanner() {
  // In a real app, this could fetch an ad or rotate through predefined ads
  const ads = [
    {
      id: 1,
      image: "https://placehold.co/800x100.png?text=Ваша+Реклама+Здесь",
      alt: "Placeholder Ad 1",
      link: "#",
      aiHint: "advertisement banner"
    },
    {
      id: 2,
      image: "https://placehold.co/800x100.png?text=Купите+Наш+Продукт!",
      alt: "Placeholder Ad 2",
      link: "#",
      aiHint: "product promotion"
    }
  ];

  // Simple logic to pick an ad, e.g., based on current time or random
  // For now, just pick the first one
  const currentAd = ads[0];
  
  // useEffect to change ad periodically could be added if desired for dynamic feel
  // const [currentAd, setCurrentAd] = useState(ads[0]);
  // useEffect(() => {
  //   const timer = setInterval(() => {
  //     setCurrentAd(prevAd => ads[(ads.findIndex(ad => ad.id === prevAd.id) + 1) % ads.length]);
  //   }, 10000); // Change ad every 10 seconds
  //   return () => clearInterval(timer);
  // }, []);


  return (
    <Card className="my-6 overflow-hidden shadow-md hover:shadow-lg transition-shadow">
      <CardContent className="p-0">
        <a href={currentAd.link} target="_blank" rel="noopener noreferrer" aria-label={currentAd.alt}>
          <Image
            src={currentAd.image}
            alt={currentAd.alt}
            width={800}
            height={100}
            className="w-full h-auto object-cover"
            data-ai-hint={currentAd.aiHint}
            priority={false} // Ads are not usually priority
          />
        </a>
      </CardContent>
    </Card>
  );
}
