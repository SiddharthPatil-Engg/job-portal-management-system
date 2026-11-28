import { useEffect, useState } from "react";
import axios from "axios";

function Jobs() {

    const [jobs, setJobs] = useState([]);

    useEffect(() => {

        axios
            .get("http://localhost:8080/jobs")
            .then(response => {

                setJobs(response.data);

            })
            .catch(error => {

                console.error(error);

            });

    }, []);

    return (

        <div>

            <h1>Available Jobs</h1>

            {jobs.map(job => (

                <div key={job.id}>

                    <h2>{job.title}</h2>

                    <p>{job.companyName}</p>

                    <p>{job.location}</p>

                    <p>{job.salary}</p>

                    <p>{job.description}</p>

                </div>

            ))}

        </div>
    );
}

export default Jobs;