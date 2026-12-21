import { BuildModel } from "@/data/BuildModel";
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const NewBuildPage: React.FC = () => {
    const navigate = useNavigate();

    useEffect(() => {
        navigate(`/b/${BuildModel.empty().serialize()}`, { replace: true });
    }, [navigate]);

    return null;
};

export default NewBuildPage;
