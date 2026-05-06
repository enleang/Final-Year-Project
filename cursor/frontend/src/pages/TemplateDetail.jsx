import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

function TemplateDetail() {
  const { id } = useParams();
  const [template, setTemplate] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/trips/templates/${id}`);
        setTemplate(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, [id]);

  if (!template) return <p>Loading...</p>;

  return (
    <div className="max-w-4xl mx-auto py-6">
      <h1 className="text-3xl font-bold">{template.title}</h1>
      <p className="text-gray-500 mt-2">{template.description}</p>

      <div className="mt-4">
        <p><strong>State:</strong> {template.state}</p>
        <p><strong>Duration:</strong> {template.duration}</p>
      </div>

      <div className="mt-6">
        <h2 className="text-xl font-bold">Itinerary</h2>
        {template.days?.map((day, index) => (
          <div key={index} className="mt-3 p-4 border rounded-xl">
            <h3 className="font-bold">Day {index + 1}</h3>
            <ul className="list-disc ml-5">
              {day.places?.map((place, i) => (
                <li key={i}>{place.name}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TemplateDetail;