import { useEffect } from "react";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { ECPGrid } from "ecp-design-system";
import { fetchConsolDetails } from "../../../slices/console-slice";
import { useParams } from "react-router-dom";
import "./full-console.scss";

const ViewFullConsole = () => {
  const dispatch = useDispatch();
  const { id } = useParams();

  type RootState = ReturnType<typeof store.getState>;
  const consoleItem = useSelector((state: RootState) => state.computeConsoleReducer.items);
  const status = useSelector((state: RootState) => state.computeConsoleReducer.status);

  useEffect(() => {
    if (id && status === "idle") {
      dispatch(fetchConsolDetails({ instanceId: id }));
    }
  }, [id]);

  return (
    <ECPGrid size={12}>
      <iframe
        src={consoleItem?.data?.[0]?.url}
        title="Full Console View"
        style={{
          width: "100%",
          height: "85vh",
          // height: "85vh",
          border: "none",
        }}
        allowFullScreen
      />
    </ECPGrid>
  );
};

export default ViewFullConsole;
