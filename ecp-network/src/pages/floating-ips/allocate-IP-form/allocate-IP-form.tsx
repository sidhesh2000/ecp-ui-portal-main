import {
  ECPBox,
  ECPButton,
  ECPSelect,
  ECPTextField,
  ECPBarChart,
  ECPTypography,
  ECPPaper,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import React, { useEffect, useMemo, useState } from "react";
import {
  allocateIP,
  fetchFloatingIpPoolList,
} from "../../../slices/floating-ips-list-slice";
import type { RootState } from "../type/floating-ip-types";
import "./allocate-IP-form.scss";
import { Utils } from "ecp-utils-lib";

export type PoolOption = {
  id: string;
  name: string;
};
type AllocateIpInputType = {
  poolSelect: string;
  description: string;
};
export interface AllocateIpFormProps {
  isExpand:boolean;
  showAlert: (message: any, type: any) => void;
  setExpand: (state: boolean) => void;
  doRefresh: () => void;
}

export default function AllocateIpForm(props: AllocateIpFormProps) {
  const { isExpand,showAlert, setExpand, doRefresh } = props;

  const dispatch = useDispatch();
  const floatingIpsPoolList = useSelector(
    (state: RootState) => state.floatingIpsListReducer.items?.poolsList?.data
  );
  const floatingIpsPoolListStatus = useSelector(
    (state: RootState) => state?.floatingIpsListReducer.status?.poolListStatus
  );
  const [allocateIpInput, setAllocateIpInput] = useState<AllocateIpInputType>({
    poolSelect: "",
    description: "",
  });
  const selectOptions = useMemo(() => {
    return floatingIpsPoolList?.map((el: PoolOption) => {
      return { label: el.name, value: el.id };
    });
  }, [floatingIpsPoolList, floatingIpsPoolListStatus]);

  const onAllocate = async () => {
    try {
      const payload = {
        pool_id: allocateIpInput.poolSelect,
        description: allocateIpInput.description,
      };
      const res = await dispatch(allocateIP(payload)).unwrap();
      doRefresh();
      showAlert(res?.status?.message, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to allocate IP",
        "error"
      );
    } finally {
      setAllocateIpInput({
        poolSelect: "",
        description: "",
      });
      setExpand(false);
    }
  };

  useEffect(() => {
    if (floatingIpsPoolListStatus === "idle") {
      dispatch(fetchFloatingIpPoolList());
    }
    else if(floatingIpsPoolListStatus==="succeeded" && floatingIpsPoolList){
      setAllocateIpInput((prev: any) => {
      return { ...prev, poolSelect: selectOptions[0].value };
    });
    }
  }, [floatingIpsPoolListStatus,floatingIpsPoolList,isExpand]);



  return (
    <ECPBox className="fip-associateip-main-container">
      

      <ECPBox className="fip-secondRow-container">
        {/* Left: form column */}
        <ECPBox className="fip-scndRow-left-wrap">
          <ECPBox mb="11px">
            <ECPSelect
              className="fip-poolIp-select"
              required
              name="fip-pool-select"
              variant="outlined"
              options={selectOptions ?? []}
              label={Utils.translate("network.FloatingIps.allocatePoolLabel")}
              value={allocateIpInput.poolSelect ?? ""}
              onChange={(e: any) =>
                setAllocateIpInput((prev: any) => {
                  return { ...prev, poolSelect: e.target.value };
                })
              }
              fullWidth
              size="small"
              MenuProps={{
                PaperProps: {
                  style: {
                    maxHeight: 240,
                  },
                },
              }}
            />
          </ECPBox>

          <ECPBox>
            <ECPTextField
              name="fip-pool-description"
              value={allocateIpInput.description ?? ""}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setAllocateIpInput((prev: any) => {
                  return { ...prev, description: e.target.value };
                })
              }
              label={Utils.translate(
                "network.FloatingIps.poolDescriptionLabel"
              )}
              variant="outlined"
              fullWidth
              size="small"
              autoComplete="off"
            />
          </ECPBox>
        </ECPBox>

        {/* Right: quota card */}
        <ECPBox className="fip-scndRow-right-wrap">
          <ECPPaper elevation={2} className="ip-graphBar-wrap">
            <ECPTypography variant="h5" className="fip-graph-title">
              {Utils.translate("network.FloatingIps.graphTitle")}
            </ECPTypography>
            <ECPBarChart
              labelRight={`30 out of 100 used`}
              value1={30}
              value2={100}
              height={72}
              graphMargin={{ top: 0, right: 0, left: -60, bottom: 0 }}
            />
          </ECPPaper>
        </ECPBox>
      </ECPBox>

      {/* Bottom right actions */}
      <ECPBox className="fip-firstRow-btn-container">
        <ECPButton
          label={Utils.translate("network.FloatingIps.allocateIpBtn")}
          variant="contained"
         // className="allocate-floatingIP-associate-btn"
          disableElevation
          disabled={!allocateIpInput.poolSelect}
          onClick={onAllocate}
        />

        <ECPButton
          label={Utils.translate("network.FloatingIps.cancelBtn")}
          variant="outlined"
          //className="allocateFloatingIPCancelBtn"
          onClick={() => {
            setAllocateIpInput({
              poolSelect: "",
              description: "",
            });
            setExpand(false);
          }}
        />
      </ECPBox>
    </ECPBox>
  );
}
