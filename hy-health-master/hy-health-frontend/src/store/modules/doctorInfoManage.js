import {
    addDoctor,
    deleteDoctor,
    getDoctorInfo,
    getDoctorLevelAndType,
    modifyDoctor,
} from "@/api/admin/doctorInfoManage";

const state = {
    // 修复点1：初始化时给doctorInfo设置空list和分页字段，避免渲染时读取undefined
    doctorInfo: { list: [], total: 0, pages: 0 },
    doctorLevelAndType: {}, // 级别/类型初始化保持空对象即可
};

const mutations = {
    GET_DOCTOR_INFO(state, payload) {
        // 修复点2：payload不存在时，兜底为默认空数据，防止赋值undefined
        state.doctorInfo = payload || { list: [], total: 0, pages: 0 };
    },
    GET_DOCTOR_LEVEL_AND_TYPE(state, payload) {
        // 修复点3：级别/类型接口也做兜底，避免接口失败导致undefined
        state.doctorLevelAndType = payload || {};
    },
};

const actions = {
    // 医生信息分页，关键字查询
    getDoctorInfo({ commit }, { pn, size, keyword }) {
        // 修复点4：添加catch捕获请求异常，避免接口报错导致代码中断
        getDoctorInfo(pn, size, keyword)
            .then((res) => {
                // 修复点5：用可选链(?.)层层兜底，防止res/data/data/doctorInfo任意一层不存在
                const doctorData = res?.data?.data?.doctorInfo || { list: [], total: 0, pages: 0 };
                commit("GET_DOCTOR_INFO", doctorData);
            })
            .catch((err) => {
                // 接口失败时，强制重置为默认空数据，避免页面报错
                commit("GET_DOCTOR_INFO", { list: [], total: 0, pages: 0 });
                console.error("医生信息查询失败：", err); // 可选：打印错误便于排查
            });
    },

    // 查询医生级别及诊治部位
    getDoctorLevelAndType({ commit }) {
        // 修复点6：级别/类型接口也加catch，防止接口失败导致组件报错
        getDoctorLevelAndType()
            .then((res) => {
                const levelTypeData = res?.data?.data || {};
                commit("GET_DOCTOR_LEVEL_AND_TYPE", levelTypeData);
            })
            .catch((err) => {
                commit("GET_DOCTOR_LEVEL_AND_TYPE", {});
                console.error("医生级别/类型查询失败：", err);
            });
    },

    // 新增（原有逻辑不变，仅保留）
    addDoctor(
        { dispatch },
        { age, levelId, name, phoneNumber, pwd, sex, typeId, size }
    ) {
        return addDoctor(age, levelId, name, phoneNumber, pwd, sex, typeId).then(
            (res) => {
                if (res?.data?.code == 10001) { // 加可选链，防止res.data不存在
                    return false;
                } else {
                    // 新增后跳转到最后一页，兜底pages为1，防止res.data.data.pages不存在
                    dispatch("getDoctorInfo", { pn: res?.data?.data?.pages || 1, size });
                    return true;
                }
            }
        ).catch((err) => {
            console.error("新增医生失败：", err);
            return false; // 异常时返回false，让前端提示失败
        });
    },

    // 删除（原有逻辑不变，加catch）
    deleteDoctor({ dispatch }, { id, pn, size, keyword }) {
        deleteDoctor(id)
            .then(() => {
                dispatch("getDoctorInfo", { pn, size, keyword });
            })
            .catch((err) => {
                console.error("删除医生失败：", err);
            });
    },

    // 修改（原有逻辑不变，加可选链和catch）
    modifyDoctor(
        { dispatch },
        {
            accountId,
            age,
            levelId,
            name,
            phoneNumber,
            pwd,
            sex,
            typeId,
            id,
            pn,
            size,
            keyword,
        }
    ) {
        return modifyDoctor(
            accountId,
            age,
            levelId,
            name,
            phoneNumber,
            pwd,
            sex,
            typeId,
            id
        ).then((res) => {
            console.log(res);
            if (res?.data?.code == 10001) { // 加可选链
                return false;
            } else {
                dispatch("getDoctorInfo", { pn, size, keyword });
                return true;
            }
        }).catch((err) => {
            console.error("修改医生失败：", err);
            return false;
        });
    },
};

export default {
    namespaced: true,
    state,
    mutations,
    actions,
};