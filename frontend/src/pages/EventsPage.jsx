import React from "react";
import { useDispatch, useSelector } from "react-redux";
import EventCard from "../components/Events/EventCard.jsx";
import Footer from "../components/Layout/Footer.jsx";
import Header from "../components/Layout/Header.jsx";
import { getAllEvents } from "../redux/actions/event.js";

const EventsPage = () => {
  const dispatch = useDispatch();
  const { allEvents, isLoading, error } = useSelector((state) => state.events);

  return (
    <div>
      <Header activeHeading={4} />
      <div className="mx-auto my-8 w-11/12">
        {allEvents?.length > 0 ? (
          allEvents.map((event) => (
            <EventCard active data={event} key={event._id} />
          ))
        ) : isLoading ? (
          <p>Loading events...</p>
        ) : error ? (
          <div className="pb-12 text-center" role="alert">
            <p className="mb-3">{error}</p>
            <button
              type="button"
              onClick={() => dispatch(getAllEvents())}
              className="rounded bg-[#3957db] px-4 py-2 text-white hover:bg-[#2f49bd]"
            >
              Try again
            </button>
          </div>
        ) : (
          <p>No events available.</p>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default EventsPage;
