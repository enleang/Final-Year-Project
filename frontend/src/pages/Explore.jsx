import { Link } from "react-router-dom";

const states = [
  {
    name: "Kuala Lumpur",
    image: "https://images.unsplash.com/photo-1508964942454-1a56651d54ac?auto=format&fit=crop&w=800&q=80",
    description: "Modern city attractions, landmarks, shopping, and food.",
    featured: true,
  },
  {
    name: "Penang",
    image: "https://images.unsplash.com/photo-1583508915901-b5f84c1dcde1?auto=format&fit=crop&w=800&q=80",
    description: "Famous for heritage streets, local food, and culture.",
    featured: true,
  },
  {
    name: "Melaka",
    image: "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=800&q=80",
    description: "Historical city with unique architecture and traditions.",
    featured: true,
  },
  { name: "Johor", description: "Theme parks, islands, shopping, and local food." },
  { name: "Kedah", description: "Rice fields, Langkawi beaches, and nature." },
  { name: "Kelantan", description: "Traditional culture, crafts, and local cuisine." },
  { name: "Negeri Sembilan", description: "Minangkabau culture and peaceful attractions." },
  { name: "Pahang", description: "Highlands, national parks, and beaches." },
  { name: "Perak", description: "Caves, old towns, food, and heritage." },
  { name: "Perlis", description: "Small peaceful state with nature and local charm." },
  { name: "Sabah", description: "Mountains, islands, wildlife, and adventure." },
  { name: "Sarawak", description: "Rainforests, longhouses, caves, and culture." },
  { name: "Selangor", description: "Urban attractions, nature parks, and food spots." },
  { name: "Terengganu", description: "Beautiful islands, beaches, and Malay traditions." },
];

function Explore() {
  const featuredStates = states.filter((state) => state.featured);
  const allStates = states.filter((state) => !state.featured);

  return (
    <div className="space-y-10">
      <section className="text-center py-10">
        <h1 className="text-4xl font-bold text-slate-800 mb-3">
          Explore Malaysia
        </h1>
        <p className="text-slate-600 max-w-2xl mx-auto">
          Discover popular destinations, restaurants, culture, and history across Malaysia.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-slate-800 mb-5">
          Top States to Visit
        </h2>

        <div className="grid gap-6 md:grid-cols-3">
          {featuredStates.map((state) => (
            <Link
              key={state.name}
              to={`/explore/${encodeURIComponent(state.name)}`}
              className="bg-white rounded-2xl shadow hover:shadow-lg transition overflow-hidden"
            >
              <img
                src={state.image}
                alt={state.name}
                className="h-52 w-full object-cover"
              />
              <div className="p-5">
                <h3 className="text-xl font-bold text-slate-800 mb-2">
                  {state.name}
                </h3>
                <p className="text-slate-600">{state.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-slate-800 mb-5">
          All States
        </h2>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {allStates.map((state) => (
            <Link
              key={state.name}
              to={`/explore/${encodeURIComponent(state.name)}`}
              className="bg-white rounded-2xl shadow p-5 hover:shadow-lg transition border border-slate-100"
            >
              <h3 className="text-lg font-bold text-slate-800 mb-2">
                {state.name}
              </h3>
              <p className="text-sm text-slate-600">{state.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Explore;