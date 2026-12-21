/*********************************************************************
 *
 *  $Id: demo.js 77661 2026-12-18 10:52:01Z seb $
 *
 *  An example that shows how to use a  Yocto-MaxiBridge
 *
 *  You can find more information on our web site:
 *   Yocto-MaxiBridge documentation:
 *      https://www.yoctopuce.com/EN/products/yocto-maxibridge/doc.html
 *   EcmaScript API Reference:
 *      https://www.yoctopuce.com/EN/doc/reference/yoctolib-ecmascript-EN.html
 *
 *********************************************************************/

"use strict";

require('yoctolib-es2017/yocto_api.js');
require('yoctolib-es2017/yocto_multicellweighscale.js');

let sensor;

async function startDemo()
{
    await YAPI.LogUnhandledPromiseRejections();
    await YAPI.DisableExceptions();

    // Access local USB devices through VirtualHub, which must be running on this machine.
    // If a password is set in VirtualHub, use "username:password@127.0.0.1" instead.
    let errmsg = new YErrorMsg();
    if(await YAPI.RegisterHub('127.0.0.1', errmsg) != YAPI.SUCCESS) {
        console.log('Cannot contact VirtualHub on 127.0.0.1: '+errmsg.msg);
        return;
    }

    // Select specified device, or use first available one
    let serial = process.argv[process.argv.length-1];
    if(serial[8] != '-') {
        // by default use any connected module suitable for the demo
        let anysensor = YMultiCellWeighScale.FirstMultiCellWeighScale();
        if(anysensor) {
            let module = await anysensor.module();
            serial = await module.get_serialNumber();
        } else {
            console.log('No matching sensor connected, check cable !');
            return;
        }
    }
    console.log('Using device '+serial);
    sensor = YMultiCellWeighScale.FindMultiCellWeighScale(serial+".multiCellWeighScale");

    if (await sensor.isOnline()) {
        // On startup, enable excitation and tare weigh scale
        cout << "Resetting tare weight..." << endl;
        sensor.set_excitation(YMultiCellWeighScale.EXCITATION_AC);
        ySleep(3000);
        sensor.tare();
    }

    refresh();
}

async function refresh()
{
    if (await sensor.isOnline()) {
        console.log('Weight : '+(await sensor.get_currentValue()) + (await sensor.get_unit()));
    } else {
        console.log('Module not connected');
    }
    setTimeout(refresh, 500);
}

startDemo();
