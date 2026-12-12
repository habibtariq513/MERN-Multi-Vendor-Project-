import React from "react";
import { useDispatch, useSelector } from "react-redux";
import styles from "../../styles/styles.js";
import EventCard from "./EventCard.jsx";
import { getAllEvents } from "../../redux/actions/event.js";

const Events = () => {
  const dispatch = useDispatch();
  const { allEvents, isLoading, error } = useSelector((state) => state.events);

  return (
    <div>
      <div className={styles.section}>
        <div className={styles.heading}>
          <h1>Popular Events</h1>
        </div>

        <div className="grid w-full">
          {allEvents?.length > 0 ? (
            <EventCard data={allEvents[0]} />
          ) : isLoading ? (
            <p>Loading events...</p>
          ) : error ? (
            <div className="text-center" role="alert">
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
      </div>
    </div>
  );
};

export default Events;
