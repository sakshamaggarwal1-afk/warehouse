
import mongoose, { Schema, Document } from "mongoose";

export interface ISimMaster extends Document{
    simid:number,
    simnumber?:string,
    phonenumber?:string,
    iccidnumber?:string,
    operator?:string,
    expirydate?:string,
    countrycode?:string,
    statecode?:string,
    locationid?:string,
    baseunitid?:string,
    active?:boolean,
    createdby?:string,
    createdlocaldatetime?:Date,
    createdoffset?:string,
    createdtimezone?:string,
    createdutcdatetime?:Date,
    modifiedby?:string,
    modifiedlocaldatetime?:Date,
    modifiedoffset?:string,
    modifiedtimezone?:string,
    modifiedutcdatetime?:Date,


}
const SimMasterSchema: Schema = new Schema(
  {
    simid: { type: String, required: true, unique: true },
    simnumber: { type: String },
    phonenumber: { type: String },
    iccidnumber: { type: String },
    operator: { type: String },
    expirydate: { type: String },
    countrycode: { type: String },
    statecode: { type: String },
    locationid: { type: String },
    baseunitid: { type: String },
    active: { type: Boolean, default: true },

    createdby: { type: String },
    createdlocaldatetime: { type: Date },
    createdoffset: { type: String },
    createdtimezone: { type: String },
    createdutcdatetime: { type: Date },

    modifiedby: { type: String },
    modifiedlocaldatetime: { type: Date },
    modifiedoffset: { type: String },
    modifiedtimezone: { type: String },
    modifiedutcdatetime: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model<ISimMaster>("SimMaster", SimMasterSchema);