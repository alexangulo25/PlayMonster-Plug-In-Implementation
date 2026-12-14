function customizeGlImpact(transactionRecord, standardLines, customLines, book) {
    nlapiLogExecution("DEBUG", "Line Count","triggers");

    var countStandard = standardLines.getCount();
    nlapiLogExecution("DEBUG", "Line Count", standardLines.getCount());
    var currLine = standardLines.getLine(0);
    var total_debitAccout = 0;
    var debitaccoutId;
    debitaccoutId = currLine.getAccountId();
    var creaditArr = [];
    var debitArr = [];

    var currentLocation = currLine.getLocationId();
    nlapiLogExecution("DEBUG", "LineLocation", currentLocation);
    var currAmount = currLine.getDebitAmount();
    var entityId = currLine.getEntityId();
    var tranSubsidiary = transactionRecord.getFieldValue('subsidiary');
    var recordType = transactionRecord.getRecordType();
    nlapiLogExecution("DEBUG", "recordType", recordType);
	var Ammount = transactionRecord.getFieldValue('total');
    var location = transactionRecord.getFieldValue('location');
    nlapiLogExecution("DEBUG", "location", location)

    if (recordType == 'itemfulfillment') {
        var linecount = transactionRecord.getLineItemCount('item');
        nlapiLogExecution("DEBUG", "linecount", linecount);

        var totalAmount = 0;
        for(var i=1;i<linecount+1;i++){
        var isDroship = transactionRecord.getLineItemValue('item', 'createdpo', i);
        nlapiLogExecution("DEBUG", "isDroship", isDroship);
        
        if(isDroship){
            // totalAmount += Number( nlapiGetLineItemValues('item', 'itemfxamount', i))

            var itemAmount =transactionRecord.getLineItemValue('item', 'itemfxamount', i);
            nlapiLogExecution("DEBUG", "itemAmount", itemAmount);
            var itemId =transactionRecord.getLineItemValue('item', 'item', i);
            nlapiLogExecution("DEBUG", "itemId", itemId);
            var quantity =transactionRecord.getLineItemValue('item', 'quantity', i);
            nlapiLogExecution("DEBUG", "itemId", itemId);
            var itemRec = nlapiLoadRecord('inventoryitem',itemId);
            var itemCogsAcc = itemRec.getFieldValue("cogsaccount");
             nlapiLogExecution("DEBUG", "itemCogsAcc", itemCogsAcc);
            var entity = transactionRecord.getFieldValue('entity');
            nlapiLogExecution("DEBUG", "entity", entity);
            //===================================================================================================//

            var poLine = transactionRecord.getLineItemValue('item', 'poline', i);
            nlapiLogExecution("DEBUG", "poLine", poLine);

            //=====================================================================================================//
           

            var plannedstandardcostSearch = nlapiSearchRecord("plannedstandardcost",null,
                [
                   ["item","anyof",itemId]
                ], 
                [
                   new nlobjSearchColumn("cost")
                ]
                );

             // Check if search returned any results
             var cost = 0;
             var rate = 0;
             var itemCategory
             var brand
//==============================================================================================//
             var poRec = nlapiLoadRecord('purchaseorder',isDroship);
             var poLinecount = poRec.getLineItemCount('item');
             
             for(v = 1; v < poLinecount+1; v++){
                var lineNum = poRec.getLineItemValue('item', 'line', v);
                nlapiLogExecution("DEBUG", "lineNum****", lineNum);
                if(poLine == lineNum){
                    // cost = poRec.getLineItemValue('item', 'amount', v);
                    rate = poRec.getLineItemValue('item', 'rate', v);
                    cost = Number(rate)*Number(quantity);
                    itemCategory = poRec.getLineItemValue('item', 'class', v);
                    brand = poRec.getLineItemValue('item', 'cseg_brand', v);

                    nlapiLogExecution("DEBUG", "cost****itemCategory*****brand", cost+'******'+itemCategory+'*******'+brand);
                    break;
                }
             }
             
             
//=============================================================================================//             
/*if (plannedstandardcostSearch) {
    cost =  plannedstandardcostSearch[0].getValue("cost");
        nlapiLogExecution("DEBUG", "Cost Value", "Cost for Item ID " + itemId + ": " + cost);
}*/
 nlapiLogExecution("DEBUG", "customLines ", customLines);
            var newLine = customLines.addNewLine();
            nlapiLogExecution('DEBUG','Available Methods',Object.keys(newLine));
            //nlapiLogExecution("DEBUG", "newLine ", JSON.stringify(newLine));
           // var newLinex = JSON.stringify(newLine);
            newLine.setDebitAmount(Number(cost));// amount from po
           // newLine.setAccountId(parseInt(itemCogsAcc));
            newLine.setAccountId(330);
            newLine.setEntityId(parseInt(entity));
            if(currentLocation){newLine.setLocationId(parseInt(currentLocation))}
            if(itemCategory){newLine.setClassId((parseInt(itemCategory)))}
            // newLinex.segments = newLine.segments || {}; 
            // newLinex.segments['cseg_brand'] = 1;
           // newLine.setSegments[0].cseg_brandId(1);
           // newLine.setCustomFieldId('cseg_brand', 1)
            if(brand){newLine.setSegmentValueId('cseg_brand', parseInt(brand))} //cseg_brand
            


            var newLine = customLines.addNewLine();
            newLine.setCreditAmount(Number(cost));
            newLine.setAccountId(112);
            newLine.setEntityId(parseInt(entity));
            if(currentLocation){newLine.setLocationId(parseInt(currentLocation))}
            if(itemCategory){newLine.setClassId((parseInt(itemCategory)))}
            // newLinex.segments = newLine.segments || {}; 
            // newLinex.segments['cseg_brand'] = 1;
            //newLine.setSegments[0].cseg_brandId(1);
           // newLine.setCustomFieldId('cseg_brand', 1)
           if(brand){newLine.setSegmentValueId('cseg_brand', parseInt(brand))} //cseg_brand
         }

        }
        

    }

    if (recordType == 'vendorbill') {
        var linecount = transactionRecord.getLineItemCount('item');
        nlapiLogExecution("DEBUG", "linecount", linecount);
        for(var i=1;i<linecount+1;i++){
            var isDroship = transactionRecord.getLineItemValue('item', 'islinkedtodropshippoline', i);
            nlapiLogExecution("DEBUG", "isDroship", isDroship);

            if(isDroship=="T"){
                var itemId =transactionRecord.getLineItemValue('item', 'item', i);
                nlapiLogExecution("DEBUG", "itemId", itemId);
                var quantity =transactionRecord.getLineItemValue('item', 'quantity', i);
                nlapiLogExecution("DEBUG", "quantity", quantity);
                var amount = transactionRecord.getLineItemValue('item', 'amount', i);
                nlapiLogExecution("DEBUG", "amount", amount);
                var rate = transactionRecord.getLineItemValue('item', 'rate', i);
                nlapiLogExecution("DEBUG", "rate", rate);

                itemCategory = transactionRecord.getLineItemValue('item', 'class', i);
                brand = transactionRecord.getLineItemValue('item', 'cseg_brand', i);

                
                var itemRec = nlapiLoadRecord('inventoryitem',itemId);
                var itemCogsAcc = itemRec.getFieldValue("cogsaccount");
                 nlapiLogExecution("DEBUG", "itemCogsAcc", itemCogsAcc);
                var entity = transactionRecord.getFieldValue('entity');
                nlapiLogExecution("DEBUG", "entity", entity);
    
                var plannedstandardcostSearch = nlapiSearchRecord("plannedstandardcost",null,
                    [
                       ["item","anyof",itemId]
                    ], 
                    [
                       new nlobjSearchColumn("cost")
                    ]
                    );
    
                 // Check if search returned any results
                 var cost = 0;
    if (plannedstandardcostSearch) {
        cost =  plannedstandardcostSearch[0].getValue("cost");
            nlapiLogExecution("DEBUG", "Cost Value", "Cost for Item ID " + itemId + ": " + cost);
    }
             var costVarient = Math.abs(Number(amount)-Number(cost*quantity));

             nlapiLogExecution("DEBUG", "entity****location*****brand", cost+'******'+itemCategory+'*******'+itemCategory);

                var newLine = customLines.addNewLine();
                newLine.setCreditAmount(Number(amount));
                //newLine.setAccountId(parseInt(itemCogsAcc));
                newLine.setAccountId(330);
                newLine.setEntityId(parseInt(entity));
                if(currentLocation){newLine.setLocationId(parseInt(currentLocation))}
                if(itemCategory){newLine.setClassId((parseInt(itemCategory)))}
                if(brand){newLine.setSegmentValueId('cseg_brand', parseInt(brand))} //cseg_brand
                nlapiLogExecution("DEBUG", "Cost Varient","" + itemId + ": " + Number(cost*quantity)+ ": " + costVarient);

             
                var newLine = customLines.addNewLine();
                newLine.setDebitAmount(Number(amount));
                newLine.setAccountId(112);
                newLine.setEntityId(parseInt(entity));
                if(currentLocation){newLine.setLocationId(parseInt(currentLocation))}
                if(itemCategory){newLine.setClassId((parseInt(itemCategory)))}
                if(brand){newLine.setSegmentValueId('cseg_brand', parseInt(brand))} //cseg_brand
             



            }


        }
    }


    }