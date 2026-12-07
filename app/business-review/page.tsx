import { notFound } from 'next/navigation';
import { BUSINESS_REVIEW } from '../../lib/business-review-only';
import './review.css';

export const metadata={title:'Explore Inner Orbit',robots:{index:false,follow:false}};
const cards=[
 ['Commons forum','Find your people in zodiac rooms, deeper conversations, and Seeking Support.','/business-review/io-commons-forum.html'],
 ['Commons moderation desk','Review reported conversations.','/business-review/commons-owner-review.html'],
 ['Avatar and frame picker','Choose an avatar and one of five colors. Compare Soulseed, Astral Bloom, and animated Starlight Aura.','/business-review/io-002-033-collectible-avatar-picker.html'],
 ['Guide profile editor','Write your bio, add a photo, and describe what you offer.','/guides-profile-draft-preview'],
 ['Featured guide rotation','Browse featured guides and explore placement options.','/guides-featured-preview'],
 ['Sponsor placements','Explore sponsorship tiers and the Support Solar System.','/business-review/io-035-sponsor-placement.html'],
 ['Milestone image cards','See and download artwork celebrating your milestones.','/business-review/io-milestone-share-cards.html'],
];
export default function Page(){
 if(!BUSINESS_REVIEW)notFound();
 return <main id="main" className="business-feature-review">
   <h1>Explore Inner Orbit</h1><p>Choose a place to explore.</p>
   <div>{cards.map(([title,blurb,href])=><article key={href}><h2>{title}</h2><p>{blurb}</p><a href={href}>Open {title.toLowerCase()}</a></article>)}</div>
 </main>;
}
